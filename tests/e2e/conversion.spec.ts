import { test, expect, type Page } from '@playwright/test';
import { PAGES } from '../helpers';

const COMMERCIAL_PAGES = PAGES.filter((p) => p.path !== '/privacidade/');

function visibleWhatsAppLinks(page: Page) {
  return page.locator('a[href^="https://wa.me/5521980409593"]:visible');
}

test.describe('Conversão — caminhos de contato', () => {
  test('página inicial: CTA principal visível na primeira dobra', async ({ page }) => {
    await page.goto('/');

    const cta = page
      .locator('main a[href^="https://wa.me/5521980409593"]')
      .filter({ hasText: 'Solicitar uma proposta' })
      .first();
    await expect(cta).toBeVisible();

    const inFold = await cta.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight;
    });
    expect(inFold, 'CTA principal fora da primeira dobra').toBe(true);

    await expect(cta).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593\?text=/);
  });

  test('primeira dobra responde: marca, serviço, localidade e contato', async ({ page }) => {
    await page.goto('/');

    const heroText = (await page.locator('main section').first().innerText()).toLowerCase();
    expect(heroText).toContain('íntegra gestão condominial');
    expect(heroText).toContain('teresópolis');
    expect(heroText).toContain('gestão condominial');
    expect(heroText).toContain('solicitar uma proposta');
    expect(heroText).toContain('júlio rebello');
    expect(heroText).toContain('rosana rebello');
  });

  for (const p of COMMERCIAL_PAGES) {
    test(`${p.path} oferece caminho de contato visível na primeira dobra`, async ({ page }) => {
      await page.goto(p.path);

      const links = await visibleWhatsAppLinks(page).count();
      expect(links, `nenhum CTA de WhatsApp visível em ${p.path}`).toBeGreaterThan(0);

      const inFold = await page.evaluate(() => {
        const candidates = Array.from(
          document.querySelectorAll<HTMLElement>('a[href^="https://wa.me/5521980409593"]'),
        );
        return candidates.some((el) => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return (
            rect.width > 0 &&
            rect.height > 0 &&
            style.visibility !== 'hidden' &&
            rect.top >= 0 &&
            rect.top < window.innerHeight
          );
        });
      });
      expect(inFold, `CTA de WhatsApp fora da primeira dobra em ${p.path}`).toBe(true);
    });
  }

  test('página de sindicatura tem CTA no cabeçalho e no corpo, sem exigir a home', async ({
    page,
  }) => {
    await page.goto('/sindico-profissional/');

    const headerCta = page
      .locator('main a[href^="https://wa.me/5521980409593"]')
      .filter({ hasText: 'Solicitar uma proposta' })
      .first();
    await expect(headerCta).toBeVisible();

    // Evidência de reputação acessível sem passar pela página inicial.
    const reviews = page
      .locator('main a[href*="google.com"]')
      .filter({ hasText: /avaliações/ })
      .first();
    await expect(reviews).toBeVisible();

    // CTA de encerramento.
    const closing = page.locator('main section').last();
    await expect(closing.locator('a[href^="https://wa.me/5521980409593"]').first()).toBeVisible();
  });

  test('página de contato tem link direto fora do assistente (sem interação)', async ({ page }) => {
    await page.goto('/contato/');

    const direct = page
      .locator('main a[href^="https://wa.me/5521980409593"]')
      .filter({ hasText: /Abrir o WhatsApp comercial/ })
      .first();
    await expect(direct).toBeVisible();
    await expect(direct).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593\?text=/);

    // O assistente está abaixo do canal direto na ordem de leitura.
    const order = await page.evaluate(() => {
      const directLink = document.querySelector('main a[href^="https://wa.me/"]');
      const assistant = document.querySelector('#assistente');
      if (!directLink || !assistant) return false;
      return Boolean(
        directLink.compareDocumentPosition(assistant) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(order).toBe(true);
  });

  test('botão flutuante não cobre controles em telas pequenas', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'comportamento do layout mobile');

    const larguras = [320, 360, 390];
    const paginas = ['/', '/guias/quanto-custa-sindico-profissional/', '/contato/', '/sobre/'];

    for (const largura of larguras) {
      await page.setViewportSize({ width: largura, height: 720 });

      for (const caminho of paginas) {
        await page.goto(caminho, { waitUntil: 'load' });
        // Espera o layout assentar (fontes locais aplicadas) antes de medir.
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(120);
        const total = await page.evaluate(() => document.documentElement.scrollHeight);

        for (let y = 0; y <= total; y += 320) {
          // Rola e espera alguns frames: o botão reavalia a sobreposição em
          // requestAnimationFrame depois do evento de scroll.
          await page.evaluate(async (top) => {
            // behavior 'instant': o CSS global usa rolagem suave, que animaria
            // a posição e invalidaria a medição.
            window.scrollTo({ top, behavior: 'instant' });
            await new Promise<void>((resolve) => {
              let quadros = 0;
              const passo = () => {
                quadros += 1;
                if (quadros >= 3) resolve();
                else window.requestAnimationFrame(passo);
              };
              window.requestAnimationFrame(passo);
            });
          }, y);

          const colisoes = await page.evaluate(() => {
            const floatEl = document.querySelector<HTMLElement>('a[aria-label^="Falar com a Íntegra"]');
            if (!floatEl) return ['float ausente'];

            // O botão se esconde sozinho quando há um controle sob ele; nesse
            // caso não há sobreposição acessível.
            if (window.getComputedStyle(floatEl).visibility === 'hidden') return [];

            const f = floatEl.getBoundingClientRect();
            const selector = 'a[href], button, summary, input, textarea, select, label';
            const achados: string[] = [];

            for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
              if (el === floatEl || floatEl.contains(el)) continue;
              const rect = el.getBoundingClientRect();
              const style = window.getComputedStyle(el);
              if (rect.width === 0 || rect.height === 0 || style.visibility === 'hidden') continue;
              const intersects =
                rect.left < f.right && rect.right > f.left && rect.top < f.bottom && rect.bottom > f.top;
              if (intersects) {
                achados.push(`${el.tagName.toLowerCase()}: ${(el.textContent ?? '').trim().slice(0, 30)}`);
              }
            }
            return achados;
          });

          expect(
            colisoes,
            `botão flutuante cobrindo controle em ${caminho} @ ${largura}px (scroll ${y})`,
          ).toEqual([]);
        }
      }
    }
  });

  test('botão flutuante aparece quando não há controle sob ele', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'comportamento do layout mobile');

    await page.setViewportSize({ width: 360, height: 720 });
    await page.goto('/', { waitUntil: 'load' });

    const float = page.locator('#whatsapp-float');
    await expect(float).toHaveCount(1);

    // Em algum ponto da rolagem o botão precisa estar visível (não pode viver
    // escondido): sem isso a proteção viraria remoção do botão.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let visivelEmAlgumPonto = false;
    for (let y = 0; y <= total && !visivelEmAlgumPonto; y += 320) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(40);
      visivelEmAlgumPonto = await float.evaluate(
        (el) => window.getComputedStyle(el).visibility !== 'hidden',
      );
    }
    expect(visivelEmAlgumPonto).toBe(true);
  });

  test('CTAs de conversão carregam atributos de evento sem script de terceiros', async ({
    page,
  }) => {
    await page.goto('/');

    const events = await page
      .locator('[data-analytics-event]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-analytics-event')));

    expect(events).toContain('whatsapp_cta_click');
    expect(events).toContain('google_reviews_click');

    // Analytics desligado por padrão: nenhum script do Google é carregado.
    const html = await page.content();
    expect(html).not.toContain('googletagmanager.com');
    expect(html).not.toContain('gtag(');
  });

  test('páginas comerciais encadeiam o próximo passo comercial', async ({ page }) => {
    await page.goto('/');
    const services = page.locator('#servicos a[href^="/"]');
    expect(await services.count()).toBeGreaterThanOrEqual(3);

    await page.goto('/conselheira-profissional/');
    await expect(
      page.locator('main a[href="/sindico-profissional/"]').first(),
    ).toBeVisible();
  });

  test('página de contato: CTA de WhatsApp na primeira dobra, sem rolar', async ({ page }) => {
    await page.goto('/contato/');

    const cta = page
      .locator('main a[href^="https://wa.me/"]')
      .filter({ hasText: 'Conversar pelo WhatsApp' })
      .first();
    await expect(cta).toBeVisible();

    const inFold = await cta.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight;
    });
    expect(inFold, 'CTA de WhatsApp fora da primeira dobra em /contato/').toBe(true);
  });

  test('primeira dobra deixa claro que o contato é pelo WhatsApp', async ({ page }) => {
    await page.goto('/');
    const heroText = (await page.locator('main section').first().innerText()).toLowerCase();
    expect(heroText).toContain('whatsapp');
  });

  test('CTA do cabeçalho identifica o WhatsApp', async ({ page, isMobile }) => {
    test.skip(isMobile, 'CTA textual do cabeçalho aparece no layout desktop');

    await page.goto('/');
    const headerCta = page.locator('header a[href^="https://wa.me/"]').first();
    await expect(headerCta).toContainText(/WhatsApp/i);
  });
});
