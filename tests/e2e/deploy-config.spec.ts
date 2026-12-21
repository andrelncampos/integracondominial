import { test, expect } from '@playwright/test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

/**
 * Verificações do `web.config` publicado (IIS / SmarterASP.NET).
 *
 * Duas camadas, deliberadamente separadas:
 *
 * 1. **Estruturais** — o XML está bem formado, o destino dos redirecionamentos é
 *    o domínio oficial (nunca `{HTTP_HOST}`), 404/MIME/cache continuam
 *    declarados e o pacote leva exatamente o mesmo arquivo.
 * 2. **Comportamentais (simulação)** — um interpretador pequeno lê as regras
 *    `<rewrite>` do próprio `web.config` e avalia requisições contra a estrutura
 *    de `dist/`: ordem das regras, `stopProcessing`, condições (`{HTTPS}`,
 *    `{HTTP_HOST}`, `{REQUEST_URI}`, `{REQUEST_FILENAME}`) e ação (`Redirect`,
 *    `None`). Isso prova a semântica da configuração — não apenas a presença de
 *    texto no XML.
 *
 * Nenhuma das duas camadas executa um IIS real: a homologação em produção é
 * feita pelo script de publicação (verificação HTTP dos 301 após o envio).
 */
const PUBLIC_WEB_CONFIG = path.resolve('public/web.config');
const DIST_WEB_CONFIG = path.resolve('dist/web.config');
const DIST_DIR = path.resolve('dist');
const CANONICAL_ORIGIN = 'https://integracondominial.com.br';

const config = readFileSync(PUBLIC_WEB_CONFIG, 'utf8');

// ── Camada 1: estrutura ──────────────────────────────────────────────────────

function actionUrls(xml: string): string[] {
  return [...xml.matchAll(/<action\s+type="Redirect"\s+url="([^"]+)"/g)].map((match) => match[1]);
}

// ── Camada 2: interpretador das regras ───────────────────────────────────────

interface RuleCondition {
  input: string;
  pattern: string;
  negate: boolean;
  matchType: string;
  ignoreCase: boolean;
}

interface Rule {
  name: string;
  stopProcessing: boolean;
  matchUrl: string;
  logicalGrouping: 'MatchAll' | 'MatchAny';
  conditions: RuleCondition[];
  actionType: string;
  actionUrl: string;
  redirectType: string;
  appendQueryString: boolean;
}

interface RequestContext {
  url: string;
  host: string;
  https: boolean;
  uri: string;
  isDirectory: boolean;
  isFile: boolean;
}

type Outcome =
  | { kind: 'redirect'; status: number; location: string; rule: string }
  | { kind: 'none'; rule: string }
  | { kind: 'continue' };

function attribute(block: string, name: string): string | undefined {
  return block.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}

function parseRules(xml: string): Rule[] {
  const withoutComments = xml.replace(/<!--[\s\S]*?-->/g, '');
  const rulesBlock = withoutComments.match(/<rewrite>([\s\S]*?)<\/rewrite>/)?.[1] ?? '';
  const parsed: Rule[] = [];

  for (const match of rulesBlock.matchAll(/<rule\b([^>]*)>([\s\S]*?)<\/rule>/g)) {
    const attrs = match[1];
    const body = match[2];
    const matchTag = body.match(/<match\b[^>]*\/>/)?.[0] ?? '';
    const actionTag = body.match(/<action\b[^>]*\/>/)?.[0] ?? '';
    const conditionsTag = body.match(/<conditions\b[^>]*>([\s\S]*?)<\/conditions>/);

    const conditions: RuleCondition[] = [];
    if (conditionsTag) {
      for (const add of conditionsTag[1].matchAll(/<add\b[^>]*\/>/g)) {
        conditions.push({
          input: attribute(add[0], 'input') ?? '',
          pattern: attribute(add[0], 'pattern') ?? '',
          negate: attribute(add[0], 'negate') === 'true',
          matchType: attribute(add[0], 'matchType') ?? '',
          ignoreCase: attribute(add[0], 'ignoreCase') === 'true',
        });
      }
    }

    parsed.push({
      name: attribute(attrs, 'name') ?? '(sem nome)',
      stopProcessing: attribute(attrs, 'stopProcessing') === 'true',
      matchUrl: attribute(matchTag, 'url') ?? '',
      logicalGrouping: (attribute(conditionsTag?.[0] ?? '', 'logicalGrouping') ?? 'MatchAll') as
        | 'MatchAll'
        | 'MatchAny',
      conditions,
      actionType: attribute(actionTag, 'type') ?? '',
      actionUrl: attribute(actionTag, 'url') ?? '',
      redirectType: attribute(actionTag, 'redirectType') ?? '',
      appendQueryString: attribute(actionTag, 'appendQueryString') !== 'false',
    });
  }

  return parsed;
}

const rules = parseRules(config);

/** Estrutura física correspondente no pacote publicado (dist/). */
function physical(urlPath: string): { isDirectory: boolean; isFile: boolean } {
  const relative = decodeURIComponent(urlPath).replace(/^\/+/, '');
  const target = path.join(DIST_DIR, relative);
  if (!target.startsWith(DIST_DIR) || !existsSync(target)) {
    return { isDirectory: false, isFile: false };
  }
  const info = statSync(target);
  return { isDirectory: info.isDirectory(), isFile: info.isFile() };
}

function buildContext(url: string): RequestContext {
  const parsed = new URL(url);
  return {
    url: parsed.pathname.replace(/^\//, ''),
    host: parsed.host,
    https: parsed.protocol === 'https:',
    uri: `${parsed.pathname}${parsed.search}`,
    ...physical(parsed.pathname),
  };
}

function matchesCondition(condition: RuleCondition, ctx: RequestContext): boolean {
  const flags = condition.ignoreCase ? 'i' : '';
  let matched: boolean;

  switch (condition.input) {
    case '{HTTPS}':
      matched = new RegExp(condition.pattern, flags).test(ctx.https ? 'on' : 'off');
      break;
    case '{HTTP_HOST}':
      matched = new RegExp(condition.pattern, flags).test(ctx.host);
      break;
    case '{REQUEST_URI}':
      matched = new RegExp(condition.pattern, flags).test(ctx.uri);
      break;
    case '{REQUEST_FILENAME}':
      if (condition.matchType === 'IsDirectory') matched = ctx.isDirectory;
      else if (condition.matchType === 'IsFile') matched = ctx.isFile;
      else throw new Error(`matchType nao suportado na simulacao: ${condition.matchType}`);
      break;
    default:
      throw new Error(`input nao suportado na simulacao: ${condition.input}`);
  }

  return condition.negate ? !matched : matched;
}

/** Avalia as regras na ordem do `web.config`, como o IIS faz. */
function evaluate(url: string): Outcome {
  const ctx = buildContext(url);

  for (const rule of rules) {
    const match = new RegExp(rule.matchUrl).exec(ctx.url);
    if (!match) continue;

    if (rule.conditions.length > 0) {
      const results = rule.conditions.map((condition) => matchesCondition(condition, ctx));
      const passed =
        rule.logicalGrouping === 'MatchAny' ? results.some(Boolean) : results.every(Boolean);
      if (!passed) continue;
    }

    if (rule.actionType === 'None') return { kind: 'none', rule: rule.name };

    if (rule.actionType === 'Redirect') {
      let location = rule.actionUrl.replace(
        /\{R:(\d+)\}/g,
        (_all, index: string) => match[Number(index)] ?? '',
      );
      const query = new URL(url).search.replace(/^\?/, '');
      if (rule.appendQueryString && query) {
        location += location.includes('?') ? `&${query}` : `?${query}`;
      }
      return {
        kind: 'redirect',
        status: rule.redirectType === 'Permanent' ? 301 : 302,
        location,
        rule: rule.name,
      };
    }

    throw new Error(`acao nao suportada na simulacao: ${rule.actionType}`);
  }

  return { kind: 'continue' };
}

/** Segue os redirecionamentos como um navegador e devolve o rastro. */
function follow(url: string, maxHops = 6): { hops: string[]; final: string; outcome: Outcome } {
  const hops: string[] = [];
  let current = url;

  for (let i = 0; i <= maxHops; i += 1) {
    const outcome = evaluate(current);
    if (outcome.kind !== 'redirect') return { hops, final: current, outcome };
    hops.push(current);
    current = outcome.location;
  }

  throw new Error(`cadeia de redirecionamentos longa demais: ${hops.join(' -> ')}`);
}

/** Um arquivo real de dist/_astro/ (o nome tem hash e muda a cada build). */
function astroAsset(extension: string): string {
  const dir = path.join(DIST_DIR, '_astro');
  const file = readdirSync(dir).find((name) => name.endsWith(extension));
  if (!file) throw new Error(`nenhum arquivo ${extension} em dist/_astro`);
  return `/_astro/${file}`;
}

// ── Testes ───────────────────────────────────────────────────────────────────

test.describe('web.config — estrutura e canonicalização', () => {
  test('regras são lidas do próprio arquivo publicado, na ordem esperada', () => {
    expect(rules.map((rule) => rule.name)).toEqual([
      'Preserva validacao SSL',
      'Pagina com barra final',
      'Index da raiz para canonico',
      'Index de pasta para canonico',
      'Dominio canonico com HTTPS',
    ]);
    expect(rules[0].stopProcessing).toBe(true);
    expect(rules[0].actionType).toBe('None');
  });

  test('redirecionamentos usam o domínio oficial explícito, nunca o Host do visitante', () => {
    const urls = actionUrls(config);
    expect(urls.length).toBe(4);

    for (const url of urls) {
      expect(url.startsWith(`${CANONICAL_ORIGIN}/`)).toBe(true);
      expect(url).not.toContain('{HTTP_HOST}');
    }
  });

  test('redirecionamentos são permanentes e preservam a query string', () => {
    const redirectRules = rules.filter((rule) => rule.actionType === 'Redirect');
    expect(redirectRules.length).toBe(4);
    for (const rule of redirectRules) {
      expect(rule.redirectType).toBe('Permanent');
      expect(rule.appendQueryString).toBe(true);
    }
  });

  test('404 personalizado, MIME e cache continuam declarados', () => {
    expect(config).toContain('<add value="index.html" />');
    expect(config).toContain('<error statusCode="404" path="404.html" responseMode="File" />');
    expect(config).toContain('<mimeMap fileExtension=".webp" mimeType="image/webp" />');
    expect(config).toContain('<mimeMap fileExtension=".avif" mimeType="image/avif" />');
    expect(config).toContain('<mimeMap fileExtension=".woff2" mimeType="font/woff2" />');
    expect(config).toContain('<clientCache cacheControlMode="DisableCache" />');
    expect(config).toContain('cacheControlMaxAge="365.00:00:00"');
  });

  test('o pacote publicado leva exatamente o mesmo web.config', () => {
    expect(readFileSync(DIST_WEB_CONFIG, 'utf8')).toBe(config);
  });
});

test.describe('web.config — comportamento das regras (simulação do URL Rewrite)', () => {
  test('/.well-known/ fica fora de todos os redirecionamentos, em HTTP e em HTTPS', () => {
    for (const url of [
      `${CANONICAL_ORIGIN}/.well-known/acme-challenge/token-de-teste`,
      'http://integracondominial.com.br/.well-known/acme-challenge/token-de-teste',
      'https://www.integracondominial.com.br/.well-known/acme-challenge/token-de-teste',
      'http://www.integracondominial.com.br/.well-known/acme-challenge/token-de-teste',
      'https://andrelncampos-005-site7.ftempurl.com/.well-known/acme-challenge/token-de-teste',
      `${CANONICAL_ORIGIN}/.well-known`,
    ]) {
      expect(evaluate(url).kind, `/.well-known/ foi redirecionado: ${url}`).toBe('none');
    }
  });

  test('a regra de /.well-known/ tem precedência e encerra a avaliação', () => {
    const outcome = evaluate('http://www.integracondominial.com.br/.well-known/acme-challenge/x');
    expect(outcome.kind).toBe('none');
    expect(outcome.kind === 'none' ? outcome.rule : '').toBe('Preserva validacao SSL');
  });

  test('HTTP -> HTTPS no domínio oficial, em um único salto', () => {
    const chain = follow('http://integracondominial.com.br/');
    expect(chain.hops).toHaveLength(1);
    expect(chain.final).toBe(`${CANONICAL_ORIGIN}/`);
  });

  test('www -> sem www e endereço temporário -> domínio oficial', () => {
    expect(follow('https://www.integracondominial.com.br/').final).toBe(`${CANONICAL_ORIGIN}/`);
    expect(follow('https://andrelncampos-005-site7.ftempurl.com/').final).toBe(
      `${CANONICAL_ORIGIN}/`,
    );
  });

  test('URL canônica não é redirecionada', () => {
    for (const url of [
      `${CANONICAL_ORIGIN}/`,
      `${CANONICAL_ORIGIN}/sindico-profissional/`,
      `${CANONICAL_ORIGIN}/guias/troca-de-gestao-condominial/`,
      `${CANONICAL_ORIGIN}/contato/`,
    ]) {
      expect(evaluate(url).kind, `canônica redirecionada: ${url}`).toBe('continue');
    }
  });

  test('/index.html e /pasta/index.html vão para a URL canônica', () => {
    expect(follow(`${CANONICAL_ORIGIN}/index.html`).final).toBe(`${CANONICAL_ORIGIN}/`);
    expect(follow(`${CANONICAL_ORIGIN}/sindico-profissional/index.html`).final).toBe(
      `${CANONICAL_ORIGIN}/sindico-profissional/`,
    );
    expect(follow(`${CANONICAL_ORIGIN}/guias/index.html`).final).toBe(`${CANONICAL_ORIGIN}/guias/`);
  });

  test('documento padrão interno não é confundido com /index.html explícito', () => {
    // "/" e "/pasta/" são resolvidos pelo defaultDocument depois das regras:
    // nenhuma delas deve casar com caminho vazio ou terminado em barra.
    for (const rule of rules.filter((item) => item.name.startsWith('Index'))) {
      const pattern = new RegExp(rule.matchUrl);
      expect(pattern.test('')).toBe(false);
      expect(pattern.test('sindico-profissional/')).toBe(false);
      expect(pattern.test('guias/')).toBe(false);
    }
    expect(evaluate(`${CANONICAL_ORIGIN}/`).kind).toBe('continue');
    expect(evaluate(`${CANONICAL_ORIGIN}/sobre/`).kind).toBe('continue');
  });

  test('página sem barra final recebe a barra em um único salto', () => {
    const chain = follow(`${CANONICAL_ORIGIN}/sobre`);
    expect(chain.hops).toEqual([`${CANONICAL_ORIGIN}/sobre`]);
    expect(chain.final).toBe(`${CANONICAL_ORIGIN}/sobre/`);
  });

  test('parâmetros de consulta são preservados em todas as normalizações', () => {
    expect(follow('http://integracondominial.com.br/sobre/?utm_source=google').final).toBe(
      `${CANONICAL_ORIGIN}/sobre/?utm_source=google`,
    );
    expect(
      follow('https://www.integracondominial.com.br/contato/?utm_source=instagram&utm_medium=social')
        .final,
    ).toBe(`${CANONICAL_ORIGIN}/contato/?utm_source=instagram&utm_medium=social`);
    expect(follow(`${CANONICAL_ORIGIN}/index.html?origem=google`).final).toBe(
      `${CANONICAL_ORIGIN}/?origem=google`,
    );
  });

  test('recursos estáticos: nada no domínio canônico e só HTTPS fora dele', () => {
    for (const asset of [astroAsset('.css'), astroAsset('.js'), '/favicon.ico', '/robots.txt', '/sitemap-0.xml']) {
      expect(evaluate(`${CANONICAL_ORIGIN}${asset}`).kind, `asset redirecionado: ${asset}`).toBe(
        'continue',
      );
      const viaHttp = evaluate(`http://integracondominial.com.br${asset}`);
      expect(viaHttp.kind).toBe('redirect');
      expect(viaHttp.kind === 'redirect' ? viaHttp.location : '').toBe(
        `${CANONICAL_ORIGIN}${asset}`,
      );
    }
  });

  test('URL inexistente não vira redirecionamento (segue para o 404)', () => {
    expect(evaluate(`${CANONICAL_ORIGIN}/nao-existe/`).kind).toBe('continue');
    expect(evaluate(`${CANONICAL_ORIGIN}/nao-existe`).kind).toBe('continue');
    expect(follow('https://www.integracondominial.com.br/nao-existe/').final).toBe(
      `${CANONICAL_ORIGIN}/nao-existe/`,
    );
  });

  test('nenhuma cadeia tem loop e todas terminam em no máximo dois saltos', () => {
    const entries = [
      'http://integracondominial.com.br/',
      'http://www.integracondominial.com.br/',
      'https://www.integracondominial.com.br/sobre',
      'https://www.integracondominial.com.br/sobre/',
      'http://integracondominial.com.br/sindico-profissional/index.html',
      'https://andrelncampos-005-site7.ftempurl.com/contato/',
      `${CANONICAL_ORIGIN}/guias/quanto-custa-sindico-profissional/`,
      `${CANONICAL_ORIGIN}/nao-existe`,
    ];

    for (const entry of entries) {
      const chain = follow(entry);
      expect(chain.hops.length, `cadeia longa demais em ${entry}`).toBeLessThanOrEqual(2);
      expect(evaluate(chain.final).kind, `loop em ${entry}`).toBe('continue');
    }
  });
});
