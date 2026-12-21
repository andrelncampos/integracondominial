import { test, expect } from '@playwright/test';
import { PAGES } from '../helpers';

test.describe('Navegação e estrutura', () => {
  for (const p of PAGES) {
    test(`página ${p.path} responde 200 com estrutura semântica`, async ({ page }) => {
      const response = await page.goto(p.path);
      expect(response?.status()).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page).toHaveTitle(/Íntegra Gestão Condominial/);
      await expect(page.locator('main#conteudo')).toBeVisible();
      await expect(page.locator('body > header')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
    });
  }

  test('links internos não apontam para páginas quebradas', async ({ page, request }) => {
    const checked = new Set<string>();

    for (const p of PAGES) {
      await page.goto(p.path);
      const hrefs = await page.$$eval('a[href^="/"]', (els) =>
        els.map((el) => el.getAttribute('href') ?? ''),
      );

      for (const href of hrefs) {
        const path = href.split('#')[0];
        if (!path || checked.has(path)) continue;
        checked.add(path);

        const res = await request.get(path);
        expect(res.status(), `link interno quebrado: ${path} (encontrado em ${p.path})`).toBe(200);
      }
    }

    expect(checked.size).toBeGreaterThan(5);
  });

  test('URLs internas usam barra final', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);
      const hrefs = await page.$$eval('a[href^="/"]', (els) =>
        els.map((el) => el.getAttribute('href') ?? ''),
      );

      for (const href of hrefs) {
        const path = href.split('#')[0];
        if (!path || path === '/') continue;
        expect(path.endsWith('/'), `URL interna sem barra final: ${href}`).toBe(true);
      }
    }
  });

  test('menu desktop navega entre as páginas', async ({ page, isMobile }) => {
    test.skip(isMobile, 'específico do layout desktop');

    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });
    await expect(nav).toBeVisible();

    await nav.getByRole('link', { name: 'Síndico profissional' }).click();
    await expect(page).toHaveURL(/\/sindico-profissional\/$/);
    await expect(page.locator('h1')).toContainText('Síndico profissional em Teresópolis');
    await expect(nav.getByRole('link', { name: 'Síndico profissional' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('menu mobile abre, navega e exibe CTA de WhatsApp', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'específico do layout mobile');

    await page.goto('/');
    const summary = page.locator('header details summary');
    await expect(summary).toBeVisible();

    await summary.click();

    const mobileNav = page.getByRole('navigation', { name: 'Navegação principal (mobile)' });
    await expect(mobileNav).toBeVisible();

    const cta = page.locator('header details').getByRole('link', { name: /Falar no WhatsApp/ });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593/);

    await mobileNav.getByRole('link', { name: 'Contato' }).click();
    await expect(page).toHaveURL(/\/contato\/$/);
    await expect(page.locator('h1')).toContainText('Fale com a Íntegra');
  });

  test('menu mobile funciona por teclado (details nativo)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'específico do layout mobile');

    await page.goto('/');
    const summary = page.locator('header details summary');
    await summary.focus();
    await page.keyboard.press('Enter');

    await expect(page.locator('header details')).toHaveAttribute('open', '');
    await expect(
      page.getByRole('navigation', { name: 'Navegação principal (mobile)' }),
    ).toBeVisible();
  });

  test('página 404 responde 404 com links de saída', async ({ page }) => {
    const response = await page.goto('/pagina-que-nao-existe/');
    expect(response?.status()).toBe(404);

    await expect(page.locator('h1')).toContainText('Página não encontrada');
    await expect(page.getByRole('link', { name: 'Voltar para a página inicial', exact: true })).toHaveAttribute(
      'href',
      '/',
    );
    await expect(page.getByRole('link', { name: 'Falar com a Íntegra', exact: true })).toHaveAttribute(
      'href',
      '/contato/',
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('skip link aparece ao focar e aponta para o conteúdo', async ({ page, isMobile }) => {
    test.skip(isMobile, 'comportamento de foco desktop');

    await page.goto('/');
    await page.keyboard.press('Tab');

    const skipLink = page.getByRole('link', { name: 'Ir para o conteúdo principal' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveAttribute('href', '#conteudo');
  });
});
