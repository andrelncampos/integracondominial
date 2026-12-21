import { test, expect } from '@playwright/test';
import { PAGES } from '../helpers';

test.describe('Saúde de execução no navegador', () => {
  for (const p of PAGES) {
    test(`${p.path} carrega sem erros de console, exceções ou requisições externas`, async ({
      page,
      baseURL,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failed: string[] = [];
      const external: string[] = [];

      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => pageErrors.push(error.message));
      page.on('requestfailed', (request) =>
        failed.push(`${request.url()} — ${request.failure()?.errorText ?? 'falha'}`),
      );
      page.on('response', (response) => {
        if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
      });
      page.on('request', (request) => {
        const url = request.url();
        if (url.startsWith('http') && !url.startsWith(baseURL as string)) {
          external.push(url);
        }
      });

      await page.goto(p.path, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');

      expect(pageErrors, `exceções JavaScript em ${p.path}`).toEqual([]);
      expect(consoleErrors, `erros de console em ${p.path}`).toEqual([]);
      expect(failed, `recursos com falha em ${p.path}`).toEqual([]);
      expect(external, `requisições externas inesperadas em ${p.path}`).toEqual([]);
    });
  }
});
