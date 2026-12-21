import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAGES } from '../helpers';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('Acessibilidade (axe-core, WCAG 2.2 AA)', () => {
  for (const p of PAGES) {
    test(`${p.path} não tem violações de acessibilidade`, async ({ page }) => {
      await page.goto(p.path);

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

      const summary = results.violations.map(
        (violation) =>
          `${violation.id} (${violation.impact}): ${violation.nodes.length} nó(s) — ${violation.nodes[0]?.target.join(' ')}`,
      );

      expect(summary).toEqual([]);
    });
  }

  test('FAQ aberto permanece acessível', async ({ page }) => {
    await page.goto('/');

    const summaries = page.locator('main details summary');
    const count = await summaries.count();
    for (let i = 0; i < count; i += 1) {
      await summaries.nth(i).click();
    }

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('assistente de contato hidratado e preenchido permanece acessível', async ({ page }) => {
    await page.goto('/contato/');
    await page.locator('#assistente').scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island:not([ssr])')).toHaveCount(1, { timeout: 20_000 });

    await page.locator('#assistente label').filter({ hasText: 'Sindicatura profissional' }).click();
    await page
      .getByLabel('Quer adiantar algum detalhe? (opcional)')
      .fill('Condomínio com 48 unidades, buscando síndico profissional.');

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('hierarquia de headings sem saltos', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.path);

      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((els) => els.map((el) => Number(el.tagName.charAt(1))));

      expect(levels[0], `primeiro heading não é h1 em ${p.path}`).toBe(1);

      for (let i = 1; i < levels.length; i += 1) {
        const previous = levels[i - 1];
        const current = levels[i];
        expect(
          current - previous,
          `salto de heading em ${p.path}: h${previous} → h${current}`,
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test('campos do assistente têm rótulo e associação correta', async ({ page }) => {
    await page.goto('/contato/');
    await page.locator('#assistente').scrollIntoViewIfNeeded();

    const fields = ['assistant-description', 'assistant-message'];
    for (const id of fields) {
      const field = page.locator(`#${id}`);
      await expect(field).toHaveAttribute('id', id);
      const labelCount = await page.locator(`label[for="${id}"]`).count();
      expect(labelCount, `campo #${id} sem rótulo associado`).toBe(1);
    }

    const radioCount = await page.getByRole('radio').count();
    expect(radioCount).toBe(4);

    // O grupo de assunto tem legenda própria e é opcional.
    const legend = page.locator('#assistente legend');
    await expect(legend).toContainText('Sobre o que você quer falar?');
    await expect(legend).toContainText('(opcional)');
  });

  test('teclado: skip link, navegação e foco visível', async ({ page, isMobile }) => {
    test.skip(isMobile, 'fluxo de teclado desktop');

    await page.goto('/');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Ir para o conteúdo principal' })).toBeFocused();

    await page.keyboard.press('Tab');
    const logoLink = page.getByRole('link', { name: /íntegra gestão condominial/i }).first();
    await expect(logoLink).toBeFocused();

    // O foco não fica preso: após alguns Tabs alcançamos um link de navegação.
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press('Tab');
    }
    const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    expect(['A', 'BUTTON', 'SUMMARY', 'INPUT']).toContain(activeTag);
  });
});
