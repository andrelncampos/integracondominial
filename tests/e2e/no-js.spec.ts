import { test, expect } from '@playwright/test';
import { PAGES } from '../helpers';

test.use({ javaScriptEnabled: false });

test.describe('Conteúdo essencial sem JavaScript', () => {
  for (const p of PAGES) {
    test(`${p.path} mantém conteúdo, navegação e contato sem JS`, async ({ page }) => {
      await page.goto(p.path);

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body > header')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
      await expect(page.locator('main')).toContainText('Íntegra');

      // Navegação principal presente no HTML (desktop e/ou menu mobile).
      expect(await page.locator('header a[href="/sobre/"]').count()).toBeGreaterThan(0);

      // Contato continua disponível sem JavaScript (CTA do topo ou botão flutuante).
      await expect(
        page.locator('a[href^="https://wa.me/5521980409593"]:visible').first(),
      ).toBeVisible();

      // Links internos e metadados essenciais.
      expect(await page.locator('main a[href^="/"]').count()).toBeGreaterThan(0);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(70);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    });
  }

  test('FAQ abre e fecha sem JavaScript (details nativo)', async ({ page }) => {
    await page.goto('/');

    const details = page.locator('main details').first();
    await expect(details).not.toHaveAttribute('open', '');

    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');

    await expect(details).toContainText('?');
  });

  test('página de contato mantém link direto para o WhatsApp sem JS', async ({ page }) => {
    await page.goto('/contato/');

    const direct = page
      .locator('#assistente')
      .getByRole('link', { name: /Fale direto pelo WhatsApp/ });
    await expect(direct).toBeVisible();
    await expect(direct).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593/);

    // O assistente é renderizado no HTML (pré-preenchido) e o link de envio
    // já funciona sem JavaScript; a alternativa direta independe dele.
    const message = page.locator('#assistente #assistant-message');
    await expect(message).toBeVisible();
    await expect(message).toHaveValue(/Olá! Conheci a Íntegra Gestão Condominial pelo site/);
    await expect(page.locator('#assistente [data-testid="whatsapp-submit"]')).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/5521980409593\?text=/,
    );
  });
});
