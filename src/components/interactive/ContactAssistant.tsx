import * as React from 'react';
import { MessageCircle, RotateCcw } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button-variants';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { publicContact } from '@/config/contact';
import { applyOrigin } from '@/lib/attribution';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

/**
 * Assistente de contato — ilha React 100% local.
 *
 * Princípios:
 * - nenhum campo obrigatório: assunto e descrição são opcionais;
 * - a mensagem final é editável antes de abrir o WhatsApp;
 * - funciona apenas no navegador (sem fetch/XHR, cookies ou storage);
 * - não coleta dados sensíveis, documentos ou informações financeiras;
 * - só abre o WhatsApp mediante ação explícita do visitante.
 */

const SUBJECTS = [
  {
    value: 'sindicatura',
    label: 'Sindicatura profissional',
    greeting: 'gostaria de conversar sobre sindicatura profissional para o meu condomínio.',
  },
  {
    value: 'conselheira',
    label: 'Conselheira profissional',
    greeting: 'gostaria de entender melhor a atuação de conselheira profissional.',
  },
  {
    value: 'gestao',
    label: 'Gestão do condomínio',
    greeting: 'gostaria de conversar sobre a gestão do meu condomínio.',
  },
  {
    value: 'outro',
    label: 'Outro assunto',
    greeting: 'gostaria de conversar sobre outro assunto relacionado ao meu condomínio.',
  },
] as const;

type Subject = (typeof SUBJECTS)[number]['value'];

const LIMITS = {
  description: 400,
  message: 600,
} as const;

const GENERIC_GREETING = 'gostaria de obter mais informações sobre seus serviços.';

/** Remove caracteres de controle (mantendo quebras de linha) e limita o tamanho. */
function cleanText(value: string, max: number): string {
  // eslint-disable-next-line no-control-regex
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, max);
}

/** Compõe a mensagem inicial a partir do assunto e da descrição (ambos opcionais). */
function composeMessage(subject: Subject | '', description: string): string {
  const option = SUBJECTS.find((item) => item.value === subject);
  const intro = `Olá! Conheci a Íntegra Gestão Condominial pelo site e ${
    option ? option.greeting : GENERIC_GREETING
  }`;
  const detail = description.trim();
  return detail ? `${intro}\n\n${detail}` : intro;
}

export default function ContactAssistant() {
  const [subject, setSubject] = React.useState<Subject | ''>('');
  const [description, setDescription] = React.useState('');
  const [message, setMessage] = React.useState(() => composeMessage('', ''));
  const [messageEdited, setMessageEdited] = React.useState(false);

  // Origem reconhecida (utm_source) é lida só depois da hidratação: o HTML
  // pré-renderizado e o primeiro render do cliente são idênticos.
  const [origin, setOrigin] = React.useState<string | null>(null);

  // A composição automática é a ÚNICA etapa que recebe a origem reconhecida.
  // Depois de qualquer edição manual, o texto do visitante é intocável: a URL
  // enviada é construída exatamente a partir da mensagem exibida.
  const composed = composeMessage(subject, description);
  const automaticMessage = applyOrigin(composed, origin);
  const whatsappUrl = buildWhatsAppUrl(message);

  // O texto digitado pelo visitante nunca vai para o href de um link: assim
  // nenhum rastreador de clique externo (por exemplo, a medição automática de
  // cliques do GA4) consegue ler o que foi digitado. Quando há texto do
  // visitante, o clique abre o WhatsApp com a mensagem completa via JS; sem
  // texto digitado, o link mantém a mensagem padrão do site e funciona até sem
  // JavaScript.
  const hasVisitorText = description.trim() !== '' || messageEdited;
  const linkHref = hasVisitorText ? publicContact.whatsappBaseUrl : whatsappUrl;

  // Evento semântico opcional: só tem efeito quando o analytics está habilitado.
  React.useEffect(() => {
    setOrigin(window.__integraOrigin ?? null);
    window.dispatchEvent(
      new CustomEvent('integra:analytics', {
        detail: { event: 'contact_assistant_open', context: 'assistant' },
      }),
    );
  }, []);

  // Mantém a prévia alinhada à composição automática (com a origem), enquanto
  // o visitante não editou a mensagem manualmente.
  React.useEffect(() => {
    if (messageEdited) return;
    setMessage(automaticMessage);
  }, [automaticMessage, messageEdited]);

  const openWhatsApp = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!hasVisitorText) return;
    event.preventDefault();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const applySubject = (value: Subject | '') => {
    setSubject(value);
    if (!messageEdited) {
      setMessage(applyOrigin(composeMessage(value, description), origin));
    }
  };

  const applyDescription = (value: string) => {
    const cleaned = cleanText(value, LIMITS.description);
    setDescription(cleaned);
    if (!messageEdited) {
      setMessage(applyOrigin(composeMessage(subject, cleaned), origin));
    }
  };

  const applyMessage = (value: string) => {
    const cleaned = cleanText(value, LIMITS.message);
    setMessage(cleaned);
    setMessageEdited(cleaned.trim() !== automaticMessage.trim());
  };

  const recompose = () => {
    setMessage(automaticMessage);
    setMessageEdited(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-6">
        <fieldset>
          <legend className="font-sans text-sm font-semibold text-foreground">
            Sobre o que você quer falar?{' '}
            <span className="font-normal text-muted-foreground">(opcional)</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUBJECTS.map((option) => {
              const selected = subject === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    'inline-flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                    selected
                      ? 'border-navy-800 bg-navy-800 text-white'
                      : 'border-border-strong text-foreground hover:bg-muted',
                  )}
                >
                  <input
                    type="radio"
                    name="assistant-subject"
                    value={option.value}
                    checked={selected}
                    onChange={() => applySubject(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
          {subject !== '' && (
            <button
              type="button"
              onClick={() => applySubject('')}
              className="mt-3 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Remover assunto selecionado
            </button>
          )}
        </fieldset>

        <div className="mt-7">
          <Label htmlFor="assistant-description">
            Quer adiantar algum detalhe?{' '}
            <span className="font-normal text-muted-foreground">(opcional)</span>
          </Label>
          <Textarea
            id="assistant-description"
            name="description"
            value={description}
            onChange={(event) => applyDescription(event.target.value)}
            placeholder="Ex.: Condomínio com 48 unidades, buscando síndico profissional para o próximo mês."
            maxLength={LIMITS.description}
            aria-describedby="assistant-description-hint"
            className="mt-2"
          />
          <p id="assistant-description-hint" className="mt-1.5 text-xs text-muted-foreground">
            Não inclua dados pessoais, documentos ou informações financeiras.{' '}
            {description.length}/{LIMITS.description} caracteres.
          </p>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-6">
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-start justify-between gap-4">
            <Label htmlFor="assistant-message">Mensagem para o WhatsApp</Label>
            {messageEdited && (
              <button
                type="button"
                onClick={recompose}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Recompor mensagem
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Você pode editar o texto abaixo antes de enviar.
          </p>

          <Textarea
            id="assistant-message"
            name="message"
            value={message}
            onChange={(event) => applyMessage(event.target.value)}
            rows={6}
            maxLength={LIMITS.message}
            data-testid="message-preview"
            className="mt-3 bg-paper"
          />

          <a
            href={linkHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={openWhatsApp}
            data-testid="whatsapp-submit"
            data-analytics-event="contact_assistant_whatsapp_click"
            data-analytics-context="assistant"
            className={cn(
              buttonVariants({ variant: 'primary', size: 'lg' }),
              'mt-5 h-auto w-full whitespace-normal py-3 text-center',
            )}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Abrir WhatsApp com esta mensagem
            <span className="sr-only"> (abre em uma nova aba)</span>
          </a>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            O assistente funciona apenas no seu navegador. Nada é salvo, e nenhum dado é enviado
            para servidores da Íntegra.
          </p>
        </div>
      </div>
    </div>
  );
}
