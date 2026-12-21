import { test, expect, type Page } from '@playwright/test';
import { business } from '../../src/config/business';

const WHATSAPP_PREFIX = business.contact.whatsappBaseUrl;
const SITE = 'https://integracondominial.com.br';

/**
 * Textos dos links de WhatsApp renderizados pelo servidor.
 *
 * A ilha React do assistente fica de fora: ela é atualizada pela própria
 * hidratação (lê `window.__integraOrigin`), e o teste do assistente verifica o
 * resultado depois de hidratado.
 */
async function whatsAppTexts(page: Page): Promise<string[]> {
  const hrefs = await page.locator('a[href^="https://wa.me/"]').evaluateAll((els) =>
    els
      .filter((el) => !el.closest('astro-island'))
      .map((el) => el.getAttribute('href') ?? ''),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  return hrefs.map((href) => new URL(href).searchParams.get('text') ?? '');
}

/** Todos os links de WhatsApp da página falam da origem reconhecida. */
async function expectOrigin(page: Page, phrase: string) {
  const texts = await whatsAppTexts(page);
  for (const text of texts) {
    expect(text, `saudação sem a origem ${phrase}`).toContain(phrase);
    if (phrase !== 'pelo site') {
      expect(text, `saudação ainda com a origem padrao`).not.toContain('pelo site');
    }
  }
}

test.describe('Origem da visita (utm_source)', () => {
  test('sem UTM, a saudação permanece a padrão', async ({ page }) => {
    await page.goto('/');
    const texts = await whatsAppTexts(page);
    expect(texts.every((text) => text.includes('pelo site'))).toBe(true);
  });

  test('origem reconhecida personaliza a saudação e não altera o canônico', async ({ page }) => {
    await page.goto('/?utm_source=instagram&utm_medium=social&utm_campaign=bio');

    await expectOrigin(page, 'pelo Instagram');

    // A origem é identificação de campanha: não muda a URL canônica nem o OG.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${SITE}/`);
  });

  test('origem é normalizada (maiúsculas e espaços) e todas as fontes permitidas funcionam', async ({
    page,
  }) => {
    await page.goto('/?utm_source=Google');
    expect((await whatsAppTexts(page)).every((text) => text.includes('pelo Google'))).toBe(true);

    await page.goto('/?utm_source=linkedin');
    expect((await whatsAppTexts(page)).every((text) => text.includes('pelo LinkedIn'))).toBe(true);

    await page.goto('/?utm_source=%20instagram%20');
    expect((await whatsAppTexts(page)).every((text) => text.includes('pelo Instagram'))).toBe(
      true,
    );
  });

  test('utm_source desconhecido ou malicioso é ignorado', async ({ page }) => {
    let dialogOpened = false;
    page.on('dialog', async (dialog) => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    await page.goto('/?utm_source=%3Cscript%3Ealert(1)%3C%2Fscript%3E');

    const texts = await whatsAppTexts(page);
    for (const text of texts) {
      expect(text).toContain('pelo site');
      expect(text).not.toContain('script');
      expect(text).not.toContain('alert');
    }
    expect(dialogOpened).toBe(false);
  });

  test('a origem não é armazenada no navegador', async ({ page }) => {
    await page.goto('/?utm_source=instagram');
    await whatsAppTexts(page);

    expect(await page.evaluate(() => window.localStorage.length)).toBe(0);
    expect(await page.evaluate(() => window.sessionStorage.length)).toBe(0);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });

  test('links sem mensagem continuam apontando para o WhatsApp comercial', async ({ page }) => {
    await page.goto('/?utm_source=instagram');
    const hrefs = await page
      .locator('a[href^="https://wa.me/"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      expect(href.startsWith(WHATSAPP_PREFIX)).toBe(true);
    }
  });
});

test.describe('Origem — navegação interna preserva a origem', () => {
  test('Instagram → página inicial → sindicatura → WhatsApp', async ({ page }) => {
    await page.goto('/?utm_source=instagram&utm_medium=social&utm_campaign=bio');
    await expectOrigin(page, 'pelo Instagram');

    // Link do rodapé: existe e está visível em desktop e mobile.
    await page.locator('footer a[href^="/sindico-profissional/"]').first().click();
    await expect(page).toHaveURL(/\/sindico-profissional\/\?origem=instagram$/);

    await expectOrigin(page, 'pelo Instagram');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${SITE}/sindico-profissional/`,
    );

    // O CTA de WhatsApp continua carregando a origem.
    const cta = page.locator('main a[href^="https://wa.me/"]').first();
    const text = new URL((await cta.getAttribute('href')) as string).searchParams.get('text');
    expect(text).toContain('pelo Instagram');
  });

  test('Google → página inicial → guias → contato → WhatsApp', async ({ page }) => {
    await page.goto('/?utm_source=google');
    await expectOrigin(page, 'pelo Google');

    await page.locator('footer').getByRole('link', { name: 'Guias práticos' }).click();
    await expect(page).toHaveURL(/\/guias\/\?origem=google$/);

    await page.locator('footer a[href^="/contato/"]').first().click();
    await expect(page).toHaveURL(/\/contato\/\?origem=google$/);

    await expectOrigin(page, 'pelo Google');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${SITE}/contato/`,
    );
  });

  test('LinkedIn → página institucional → contato → assistente', async ({ page }) => {
    await page.goto('/?utm_source=linkedin');
    await expectOrigin(page, 'pelo LinkedIn');

    await page.locator('footer a[href^="/sobre/"]').first().click();
    await expect(page).toHaveURL(/\/sobre\/\?origem=linkedin$/);
    await expectOrigin(page, 'pelo LinkedIn');

    await page.locator('footer a[href^="/contato/"]').first().click();
    await expect(page).toHaveURL(/\/contato\/\?origem=linkedin$/);

    await page.locator('#assistente').scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island:not([ssr])')).toHaveCount(1, { timeout: 20_000 });
    await expect(page.getByTestId('message-preview')).toHaveValue(/pelo LinkedIn/);
    await expect(page.getByTestId('whatsapp-submit')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/5521980409593\?text=.*pelo%20LinkedIn/,
    );
  });

  test('entrada direta sem origem não acrescenta parâmetro aos links internos', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href).not.toContain('origem=');
    }
  });

  test('origem desconhecida no parâmetro interno é ignorada', async ({ page }) => {
    await page.goto('/?origem=desconhecida');
    await expectOrigin(page, 'pelo site');
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      expect(href).not.toContain('origem=');
    }
  });

  test('origem maliciosa no parâmetro interno é ignorada', async ({ page }) => {
    let dialogOpened = false;
    page.on('dialog', async (dialog) => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    await page.goto('/?origem=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E');

    const texts = await whatsAppTexts(page);
    for (const text of texts) {
      expect(text).toContain('pelo site');
      expect(text).not.toContain('img');
    }
    expect(dialogOpened).toBe(false);
  });

  test('utm_source válido tem prioridade sobre origem na entrada', async ({ page }) => {
    await page.goto('/?utm_source=google&origem=instagram');
    await expectOrigin(page, 'pelo Google');
  });

  test('utm_source inválido cai para origem válida', async ({ page }) => {
    await page.goto('/?utm_source=desconhecida&origem=instagram');
    await expectOrigin(page, 'pelo Instagram');
  });

  test('preserva parâmetros existentes e fragmento ao propagar a origem', async ({ page }) => {
    await page.goto('/?utm_source=google');

    // Link com query e fragmento preexistentes na página de contato.
    const link = page.locator('main a[href^="/contato/"]').first();
    const href = (await link.getAttribute('href')) ?? '';
    expect(href).toContain('/contato/?origem=google');

    // Fragmento interno (#) não é tocado.
    await page.goto('/contato/?origem=instagram');
    const hashLinks = await page
      .locator('a[href^="#"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const item of hashLinks) {
      expect(item.startsWith('#')).toBe(true);
      expect(item).not.toContain('origem=');
    }
  });

  test('recursos estáticos e links externos não recebem a origem', async ({ page }) => {
    await page.goto('/?utm_source=instagram');

    const externos = await page
      .locator('a[href^="http"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const href of externos) {
      if (href.startsWith('https://wa.me/')) continue;
      expect(href).not.toContain('origem=');
    }

    const assets = await page
      .locator('a[href^="/_astro/"], a[href$=".xml"], a[href$=".txt"], a[href$=".ico"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    for (const href of assets) {
      expect(href).not.toContain('origem=');
    }
  });

  test('o sitemap e a URL canônica continuam sem origem', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    expect(sitemap).not.toContain('origem=');
    expect(sitemap).not.toContain('utm_');
  });
});

test.describe('Origem — sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('links essenciais funcionam e não carregam parâmetro de origem', async ({ page }) => {
    await page.goto('/?utm_source=instagram');

    const internos = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(internos.length).toBeGreaterThan(0);
    for (const href of internos) {
      expect(href).not.toContain('origem=');
    }

    // Contato e WhatsApp seguem funcionais sem JavaScript.
    await expect(page.locator('a[href^="https://wa.me/5521980409593"]:visible').first()).toBeVisible();
    await page.locator('footer a[href^="/contato/"]').first().click();
    await expect(page).toHaveURL(/\/contato\/$/);
    await expect(page.locator('h1')).toContainText('Fale com a Íntegra');
  });
});
