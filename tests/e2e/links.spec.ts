import { test, expect } from '@playwright/test';
import { business } from '../../src/config/business';
import { internal } from '../../src/config/internal';
import { EXPECTED_WHATSAPP_REGEX, HOME_WHATSAPP_MESSAGE, PAGES, WHATSAPP_BASE } from '../helpers';

test.describe('Links de contato e canais oficiais', () => {
  test('todas as páginas têm CTA de WhatsApp válido e seguro', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);

      const links = page.locator(`a[href^="${WHATSAPP_BASE}"]`);
      const count = await links.count();
      expect(count, `sem link de WhatsApp em ${p.path}`).toBeGreaterThan(0);

      for (let i = 0; i < count; i += 1) {
        const link = links.nth(i);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
        await expect(link).toHaveAttribute('rel', /noreferrer/);
        await expect(link).toHaveAttribute('href', EXPECTED_WHATSAPP_REGEX);
      }
    }
  });

  test('mensagem inicial do WhatsApp da home está codificada corretamente', async ({ page }) => {
    await page.goto('/');

    const href = await page
      .locator('main a[href^="https://wa.me/"]')
      .first()
      .getAttribute('href');
    expect(href).toBeTruthy();

    const url = new URL(href as string);
    expect(url.origin + url.pathname).toBe('https://wa.me/5521980409593');
    expect(url.searchParams.get('text')).toBe(HOME_WHATSAPP_MESSAGE);
  });

  test('canais oficiais aparecem no rodapé com URLs corretas', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');

    await expect(footer.getByRole('link', { name: /^Instagram/ })).toHaveAttribute(
      'href',
      business.social.instagram.url,
    );
    await expect(footer.getByRole('link', { name: /LinkedIn de Júlio Rebello/ })).toHaveAttribute(
      'href',
      business.social.linkedin.url,
    );
    await expect(footer.getByRole('link', { name: /Perfil no Google/ })).toHaveAttribute(
      'href',
      business.social.googleProfile.url,
    );
    await expect(footer.getByRole('link', { name: /WhatsApp comercial/ })).toHaveAttribute(
      'href',
      EXPECTED_WHATSAPP_REGEX,
    );
  });

  test('página de contato lista telefone, canais e localidade', async ({ page }) => {
    await page.goto('/contato/');
    const main = page.locator('main');

    expect(await main.locator('a[href="tel:+5521980409593"]').count()).toBeGreaterThan(0);
    await expect(main.locator(`a[href="${business.social.instagram.url}"]`)).toBeVisible();
    await expect(main.locator(`a[href="${business.social.linkedin.url}"]`)).toBeVisible();
    await expect(main.locator(`a[href="${business.social.googleProfile.url}"]`)).toBeVisible();
    await expect(main).toContainText('Teresópolis, RJ');
    await expect(main).toContainText('+55 21 98040-9593');
  });

  test('não há referências à identidade antiga nem links http://', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);
      const html = await page.content();

      expect(html, `referência ao site antigo em ${p.path}`).not.toContain('negocio.site');
      expect(html, `referência à identidade antiga em ${p.path}`).not.toContain('JR Síndico');
      expect(html, `link http:// em ${p.path}`).not.toMatch(/href="http:\/\//);
      expect(html, `dado interno publicado em ${p.path}`).not.toContain(
        internal.contactEmail.address,
      );
    }
  });
});
