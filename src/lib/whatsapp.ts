import { publicContact } from '@/config/contact';

/**
 * Mensagens iniciais do WhatsApp por contexto de página.
 *
 * Cada mensagem qualifica a origem da conversa sem rastreamento pessoal:
 * a página de sindicatura menciona o serviço e Teresópolis; o contato genérico
 * pede informações sobre os serviços. O visitante sempre decide se envia —
 * nada é disparado automaticamente e a mensagem pode ser editada no WhatsApp
 * ou no assistente de contato.
 */
export const WHATSAPP_MESSAGES = {
  home: 'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre a gestão do meu condomínio.',
  sindico:
    'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre sindicatura profissional para o meu condomínio em Teresópolis.',
  conselheira:
    'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de entender melhor a atuação de conselheira profissional.',
  contato:
    'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de obter mais informações sobre seus serviços.',
  sobre:
    'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre o meu condomínio.',
  privacidade:
    'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre a gestão do meu condomínio.',
  erro: 'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre o meu condomínio.',
} as const;

export type WhatsAppContext = keyof typeof WHATSAPP_MESSAGES;

/** Constrói a URL do WhatsApp comercial com mensagem opcional codificada. */
export function buildWhatsAppUrl(message?: string): string {
  const base = publicContact.whatsappBaseUrl;
  // O texto vai como está: o que o visitante lê na prévia é exatamente o que
  // chega ao WhatsApp (sem trim nem outra transformação depois da exibição).
  const text = message ?? '';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** URL do WhatsApp já com a mensagem padrão do contexto informado. */
export function whatsAppUrlFor(context: WhatsAppContext): string {
  return buildWhatsAppUrl(WHATSAPP_MESSAGES[context]);
}

/** Link telefônico (tel:) para o número comercial. */
export const phoneHref = `tel:${publicContact.phoneE164}`;
