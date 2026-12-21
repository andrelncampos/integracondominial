/**
 * Origem declarada da visita (`utm_source`) — identificação opcional e sem
 * rastreamento.
 *
 * - A origem é reconhecida na página de entrada: `utm_source` tem prioridade e,
 *   na ausência dele, vale o parâmetro interno `origem` (usado para preservar a
 *   origem na navegação interna).
 * - Só valores da lista permitida são reconhecidos; qualquer outro valor é
 *   ignorado e nunca entra em mensagens, links ou eventos.
 * - Nada é gravado no navegador: sem cookies, sem localStorage/sessionStorage e
 *   sem identificador de visitante. A origem viaja apenas como `?origem=<fonte>`
 *   nos links internos da página — e desaparece assim que o visitante sai do
 *   site.
 * - A URL canônica, o Open Graph e o sitemap não mudam em função da origem.
 */

/** Frase usada nas mensagens quando a origem não é conhecida. */
export const DEFAULT_ORIGIN_PHRASE = 'pelo site';

/** Parâmetro interno que preserva a origem na navegação entre páginas. */
export const ORIGIN_PARAM = 'origem';

/** Fontes reconhecidas: chave = fonte normalizada; valor = frase na mensagem. */
export const ORIGIN_PHRASES = {
  google: 'pelo Google',
  instagram: 'pelo Instagram',
  linkedin: 'pelo LinkedIn',
  facebook: 'pelo Facebook',
  whatsapp: 'pelo WhatsApp',
  indicacao: 'por indicação',
} as const;

export type OriginSource = keyof typeof ORIGIN_PHRASES;

declare global {
  interface Window {
    /** Frase da origem reconhecida, definida pelo script inline do layout. */
    __integraOrigin?: string;
    /** Fonte normalizada da origem (chave da lista permitida). */
    __integraOriginSource?: string;
  }
}

/** Normaliza o valor recebido para uma fonte permitida (ou null). */
export function normalizeOrigin(raw: string | null | undefined): OriginSource | null {
  const key = (raw ?? '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(ORIGIN_PHRASES, key)
    ? (key as OriginSource)
    : null;
}

/** Frase da origem reconhecida, ou null quando o valor não é aceito. */
export function originPhrase(raw: string | null | undefined): string | null {
  const source = normalizeOrigin(raw);
  return source ? ORIGIN_PHRASES[source] : null;
}

/** Troca a origem padrão pela origem reconhecida, quando houver. */
export function applyOrigin(message: string, phrase: string | null | undefined): string {
  if (!phrase || !message.includes(DEFAULT_ORIGIN_PHRASE)) return message;
  return message.replace(DEFAULT_ORIGIN_PHRASE, phrase);
}

/**
 * Script inline mínimo (sem dependências e sem rede) executado no fim do body:
 *
 * 1. reconhece a origem (`utm_source` válido; senão `origem` válido);
 * 2. ajusta a saudação dos links de WhatsApp já renderizados pelo servidor;
 * 3. acrescenta `?origem=<fonte>` aos links internos de navegação, preservando
 *    os demais parâmetros e o fragmento.
 *
 * Componentes React (ilhas `astro-island`) ficam de fora da reescrita: eles
 * leem `window.__integraOrigin` por conta própria, o que evita divergência de
 * hidratação.
 */
export function originScript(): string {
  return `(function () {
  var phrases = ${JSON.stringify(ORIGIN_PHRASES)};
  var param = ${JSON.stringify(ORIGIN_PARAM)};
  var padrao = ${JSON.stringify(DEFAULT_ORIGIN_PHRASE)};
  var params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch (error) {
    return;
  }

  function reconhecida(valor) {
    var chave = (valor || '').trim().toLowerCase();
    return chave && Object.prototype.hasOwnProperty.call(phrases, chave) ? chave : '';
  }

  // utm_source válido tem prioridade; "origem" preserva a origem na navegação.
  var key = reconhecida(params.get('utm_source')) || reconhecida(params.get(param));
  if (!key) return;

  var phrase = phrases[key];
  window.__integraOrigin = phrase;
  window.__integraOriginSource = key;

  var links = document.querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    if (link.closest && link.closest('astro-island')) continue;
    var href = link.getAttribute('href') || '';
    if (!href) continue;

    // 1. Links de WhatsApp: troca a saudação padrão pela origem reconhecida.
    if (href.indexOf('https://wa.me/') === 0) {
      var at = href.indexOf('text=');
      if (at < 0) continue;
      var texto;
      try {
        texto = decodeURIComponent(href.slice(at + 5));
      } catch (error) {
        continue;
      }
      if (texto.indexOf(padrao) < 0) continue;
      link.setAttribute(
        'href',
        href.slice(0, at + 5) + encodeURIComponent(texto.replace(padrao, phrase))
      );
      continue;
    }

    // 2. Links internos de navegação: preserva a origem entre páginas.
    if (href.charAt(0) !== '/' || href.indexOf('//') === 0) continue;
    if (href.indexOf('/_astro/') === 0) continue;

    var hash = '';
    var hashAt = href.indexOf('#');
    if (hashAt >= 0) {
      hash = href.slice(hashAt);
      href = href.slice(0, hashAt);
    }

    var query = '';
    var queryAt = href.indexOf('?');
    if (queryAt >= 0) {
      query = href.slice(queryAt + 1);
      href = href.slice(0, queryAt);
    }

    // Arquivos (sitemap, robots, imagens, favicon) não recebem o parâmetro.
    var ultimo = href.split('/').pop() || '';
    if (ultimo.indexOf('.') >= 0) continue;

    var partes = query ? query.split('&') : [];
    var mantidas = [];
    for (var j = 0; j < partes.length; j++) {
      if (!partes[j]) continue;
      if (partes[j].indexOf(param + '=') === 0) continue;
      mantidas.push(partes[j]);
    }
    mantidas.push(param + '=' + encodeURIComponent(key));
    link.setAttribute('href', href + '?' + mantidas.join('&') + hash);
  }
})();`;
}
