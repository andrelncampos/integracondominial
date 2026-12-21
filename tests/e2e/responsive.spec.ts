import { test, expect } from '@playwright/test';
import { PAGES } from '../helpers';

const WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920];

test.describe('Responsividade', () => {
  test.skip(({ isMobile }) => isMobile, 'varredura de larguras executada no projeto desktop');

  for (const p of PAGES) {
    test(`${p.path} não tem rolagem horizontal entre 360px e 1920px`, async ({ page }) => {
      await page.goto(p.path);

      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(60);

        const result = await page.evaluate(() => {
          const doc = document.documentElement;
          const overflow = doc.scrollWidth - doc.clientWidth;

          let offenders: string[] = [];
          if (overflow > 1) {
            offenders = Array.from(document.querySelectorAll<HTMLElement>('body *'))
              .filter((el) => {
                const rect = el.getBoundingClientRect();
                return rect.width > 0 && (rect.right > window.innerWidth + 1 || rect.left < -1);
              })
              .slice(0, 6)
              .map((el) => {
                const cls = (el.getAttribute('class') ?? '').split(/\s+/).slice(0, 3).join('.');
                return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}`;
              });
          }

          return { overflow, offenders };
        });

        expect(
          result.overflow,
          `overflow horizontal em ${p.path} @ ${width}px: ${result.offenders.join(' | ')}`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }

  test('navegação alterna entre menu desktop e menu mobile no breakpoint correto', async ({
    page,
  }) => {
    await page.goto('/');

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
    await expect(page.locator('header details summary')).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeHidden();
    await expect(page.locator('header details summary')).toBeVisible();
  });

  test('botão flutuante de WhatsApp aparece apenas em telas pequenas', async ({ page }) => {
    await page.goto('/');
    const float = page.locator('a[aria-label^="Falar com a Íntegra"]');

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(float).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(float).toBeVisible();
    await expect(float).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593/);
  });

  test('controles principais têm área de toque de pelo menos 24px', async ({ page }) => {
    await page.goto('/');
    await page.setViewportSize({ width: 390, height: 844 });

    const selectors = [
      'header details summary',
      'main a[href^="https://wa.me/"]',
      'main a[href^="/"]',
      'main details summary',
    ];

    for (const selector of selectors) {
      const boxes = await page.locator(selector).evaluateAll((els) =>
        els
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
          })
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return { w: rect.width, h: rect.height, text: (el.textContent ?? '').trim().slice(0, 30) };
          }),
      );

      for (const box of boxes) {
        // Links inline em parágrafos são isentos pela WCAG 2.2 (2.5.8);
        // aqui verificamos botões, CTAs e itens de navegação.
        expect(box.h, `alvo baixo (${box.h}px) em ${selector}: "${box.text}"`).toBeGreaterThanOrEqual(
          24,
        );
      }
    }
  });
});
