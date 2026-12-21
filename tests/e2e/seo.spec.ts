import { test, expect } from '@playwright/test';
import { PAGES, SITE } from '../helpers';

test.describe('SEO técnico e dados estruturados', () => {
  for (const p of PAGES) {
    test(`${p.path} tem título, descrição, canônico e um único H1`, async ({ page }) => {
      await page.goto(p.path);

      const title = await page.title();
      expect(title.length, `título muito curto em ${p.path}`).toBeGreaterThan(15);
      expect(title.length, `título muito longo em ${p.path}`).toBeLessThan(75);
      expect(title).toContain('Íntegra Gestão Condominial');

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0, `descrição curta em ${p.path}`).toBeGreaterThan(70);
      expect(description?.length ?? 0, `descrição longa em ${p.path}`).toBeLessThan(200);

      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE}${p.path}`,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
      await expect(page.locator('meta[name="keywords"]')).toHaveCount(0);
      await expect(page.locator('link[rel="icon"][sizes="96x96"]')).toHaveAttribute(
        'href',
        '/favicon-96.png',
      );

      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        `${SITE}${p.path}`,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `${SITE}/og-image.png`,
      );
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'pt_BR');
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
    });
  }

  test('JSON-LD é válido, factual e sem marcação de avaliações', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);

      const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(scripts.length, `JSON-LD ausente ou duplicado em ${p.path}`).toBe(1);

      const raw = scripts[0];
      const data = JSON.parse(raw) as { '@context': string; '@graph': Record<string, unknown>[] };

      expect(data['@context']).toBe('https://schema.org');
      expect(Array.isArray(data['@graph'])).toBe(true);

      const types = data['@graph']
        .flatMap((node) => (Array.isArray(node['@type']) ? node['@type'] : [node['@type']]))
        .map(String);

      expect(types, `Organization ausente em ${p.path}`).toContain('Organization');
      expect(types, `WebSite ausente em ${p.path}`).toContain('WebSite');
      // WebPage ou um de seus subtipos usados nas páginas institucionais.
      expect(
        types.some((type) => ['WebPage', 'AboutPage', 'ContactPage'].includes(type)),
        `WebPage ausente em ${p.path}`,
      ).toBe(true);

      if (p.path === '/') {
        expect(types).toContain('Person');
      } else {
        expect(types, `BreadcrumbList ausente em ${p.path}`).toContain('BreadcrumbList');
      }

      // Nunca emitir avaliações da própria empresa em dados estruturados.
      expect(raw).not.toMatch(/aggregateRating|AggregateRating|"review"|"Review"/);

      // Nenhuma propriedade inventada (dados não confirmados).
      expect(raw).not.toMatch(
        /"openingHours|"priceRange|"geo"|"streetAddress"|"postalCode"|"taxID"|"vatID"|"award"|"foundingDate"/,
      );

      // Sem endereço público confirmado, não emitimos LocalBusiness/ProfessionalService
      // nem qualquer endereço — apenas Organization com areaServed.
      expect(raw).not.toMatch(/LocalBusiness|ProfessionalService|"address"/);
    }
  });

  test('entidade digital: sameAs da organização e das pessoas está correto', async ({ page }) => {
    await page.goto('/');

    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw as string) as { '@graph': Record<string, unknown>[] };

    const organization = data['@graph'].find((node) => node['@type'] === 'Organization');
    expect(organization).toBeTruthy();
    expect(organization?.['@id']).toBe('https://integracondominial.com.br/#organization');

    const sameAs = (organization?.sameAs ?? []) as string[];
    expect(sameAs).toContain('https://www.instagram.com/integra_gestaocondominial/');
    expect(sameAs.some((url) => url.includes('google.com'))).toBe(true);
    // LinkedIn é perfil pessoal de Júlio: não entra como canal da organização.
    expect(sameAs.some((url) => url.includes('linkedin.com'))).toBe(false);

    const julio = data['@graph'].find(
      (node) => node['@type'] === 'Person' && node.name === 'Júlio Rebello',
    );
    expect((julio?.sameAs as string[] | undefined)?.some((url) => url.includes('linkedin.com'))).toBe(
      true,
    );
  });

  test('logotipo oficial: dados estruturados, arquivo público e exibição no site', async ({
    page,
    request,
  }) => {
    await page.goto('/');

    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw as string) as { '@graph': Record<string, unknown>[] };
    const organization = data['@graph'].find((node) => node['@type'] === 'Organization');
    const logo = organization?.logo as
      | { url?: string; width?: number; height?: number }
      | undefined;
    expect(logo?.url).toBe(`${SITE}/logo-integra.jpg`);
    expect(logo?.width).toBe(512);
    expect(logo?.height).toBe(512);

    const response = await request.get('/logo-integra.jpg');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/jpeg');

    // O selo é decorativo (alt vazio): o nome da marca vem do texto ao lado.
    const headerLogo = page.locator('header a[href="/"] img');
    await expect(headerLogo).toHaveCount(1);
    await expect(headerLogo).toHaveAttribute('alt', '');
    expect(
      await headerLogo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
    ).toBe(true);

    const footerLogo = page.locator('footer img');
    await expect(footerLogo).toHaveCount(1);
    expect(
      await footerLogo.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
    ).toBe(true);
  });

  test('ícones do site e manifest existem e são servidos', async ({ request }) => {
    for (const file of [
      '/favicon.ico',
      '/favicon-32.png',
      '/favicon-96.png',
      '/apple-touch-icon.png',
      '/icon-192.png',
      '/icon-512.png',
    ]) {
      const response = await request.get(file);
      expect(response.status(), `arquivo ausente: ${file}`).toBe(200);
      expect(response.headers()['content-type'], `tipo incorreto: ${file}`).toMatch(/^image\//);
    }

    // O favicon de maior resolução precisa ter 96×96 reais (o Google considera
    // ícones a partir de 48×48).
    const icon96 = await request.get('/favicon-96.png');
    const bytes = await icon96.body();
    expect(bytes.subarray(1, 4).toString('ascii')).toBe('PNG');
    expect(bytes.readUInt32BE(16)).toBe(96);
    expect(bytes.readUInt32BE(20)).toBe(96);

    const manifestResponse = await request.get('/site.webmanifest');
    expect(manifestResponse.status()).toBe(200);
    const manifest = (await manifestResponse.json()) as { icons: { src: string }[] };
    expect(manifest.icons.map((icon) => icon.src)).toEqual(['/icon-192.png', '/icon-512.png']);
  });

  test('títulos e descrições são únicos entre as páginas', async ({ page }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();

    for (const p of PAGES) {
      await page.goto(p.path);
      const title = await page.title();
      const description = (await page
        .locator('meta[name="description"]')
        .getAttribute('content')) as string;

      expect(titles.has(title), `título duplicado em ${p.path}: ${title}`).toBe(false);
      expect(
        descriptions.has(description),
        `descrição duplicada em ${p.path}`,
      ).toBe(false);

      titles.set(title, p.path);
      descriptions.set(description, p.path);
    }

    expect(titles.size).toBe(PAGES.length);
    expect(descriptions.size).toBe(PAGES.length);
  });

  test('imagens têm alt, dimensões e carregamento adequados', async ({ page }) => {
    await page.goto('/');

    const images = await page.locator('main img').evaluateAll((els) =>
      els.map((el) => ({
        alt: el.getAttribute('alt'),
        width: el.getAttribute('width'),
        height: el.getAttribute('height'),
        loading: el.getAttribute('loading'),
        src: el.getAttribute('src') ?? '',
      })),
    );

    expect(images.length).toBeGreaterThanOrEqual(2);

    for (const image of images) {
      expect(image.width, `imagem sem width: ${image.src}`).toBeTruthy();
      expect(image.height, `imagem sem height: ${image.src}`).toBeTruthy();
      expect(image.alt, `imagem sem atributo alt: ${image.src}`).not.toBeNull();
    }

    // A imagem do hero é informativa e carrega com prioridade; a faixa é decorativa e lazy.
    const hero = images.find((image) => image.src.includes('hero-'));
    expect(hero?.alt).toMatch(/edifício residencial/i);
    expect(hero?.loading).not.toBe('lazy');

    const band = images.find((image) => image.src.includes('faixa-'));
    expect(band?.alt).toBe('');
    expect(band?.loading).toBe('lazy');
  });

  test('página 404 é noindex e não tem canônico', async ({ page }) => {
    await page.goto('/pagina-que-nao-existe/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test('sitemap inclui todas as páginas públicas e exclui a 404', async ({ request }) => {
    const indexResponse = await request.get('/sitemap-index.xml');
    expect(indexResponse.status()).toBe(200);
    expect(await indexResponse.text()).toContain('/sitemap-0.xml');

    const sitemapResponse = await request.get('/sitemap-0.xml');
    expect(sitemapResponse.status()).toBe(200);
    const xml = await sitemapResponse.text();

    for (const p of PAGES) {
      expect(xml, `sitemap sem ${p.path}`).toContain(`<loc>${SITE}${p.path}</loc>`);
    }
    expect(xml).not.toContain('/404');
  });

  test('robots.txt permite indexação e aponta para o sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);

    const text = await response.text();
    expect(text).toContain('User-agent: *');
    expect(text).toContain('Allow: /');
    expect(text).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });

  test('imagem OG existe e tem dimensões declaradas corretas', async ({ request }) => {
    const response = await request.get('/og-image.png');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');

    const body = await response.body();
    // Assinatura PNG + largura/altura nos bytes 16..24 (big-endian).
    expect(body.subarray(1, 4).toString('ascii')).toBe('PNG');
    expect(body.readUInt32BE(16)).toBe(1200);
    expect(body.readUInt32BE(20)).toBe(630);
  });
});
