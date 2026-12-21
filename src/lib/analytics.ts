/**
 * Eventos semânticos de conversão (opcionais).
 *
 * As marcações `data-analytics-event` / `data-analytics-context` ficam no HTML
 * sem custo de JavaScript. Quando o Google Analytics 4 está habilitado
 * (`src/config/site.ts`), `Analytics.astro` inclui um ouvinte mínimo que envia
 * o evento ao gtag com o contexto da página/componente.
 *
 * Nunca são enviados dados pessoais, conteúdo de mensagens ou campos digitados.
 */
export type AnalyticsEvent =
  | 'whatsapp_cta_click'
  | 'contact_assistant_open'
  | 'contact_assistant_whatsapp_click'
  | 'google_reviews_click'
  | 'instagram_click';

/** Atributos HTML para marcar um elemento como origem de um evento. */
export function analyticsAttrs(event: AnalyticsEvent, context: string) {
  return {
    'data-analytics-event': event,
    'data-analytics-context': context,
  };
}
