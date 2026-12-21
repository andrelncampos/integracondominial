import { test, expect, type Page } from '@playwright/test';

const DESCRIPTION_LABEL = 'Quer adiantar algum detalhe? (opcional)';
const MESSAGE_LABEL = 'Mensagem para o WhatsApp';

const GENERIC_INTRO =
  'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de obter mais informações sobre seus serviços.';

/** Abre a página de contato e aguarda a hidratação da ilha React. */
async function openAssistant(page: Page, caminho = '/contato/') {
  await page.goto(caminho);
  await page.locator('#assistente').scrollIntoViewIfNeeded();

  // O Astro remove o atributo `ssr` da ilha quando a hidratação termina.
  await expect(page.locator('astro-island:not([ssr])')).toHaveCount(1, { timeout: 20_000 });

  const message = page.getByTestId('message-preview');
  await expect(message).toBeVisible();
  return message;
}

/** Seleciona um assunto clicando no rótulo visível (o input é sr-only). */
async function selectSubject(page: Page, label: string) {
  await page.locator('#assistente label').filter({ hasText: label }).click();
}

/**
 * Substitui `window.open` por um registro local. O assistente abre o WhatsApp
 * com a mensagem digitada por essa via — o teste não deve sair do site.
 * Precisa ser chamado antes de navegar para a página.
 */
async function stubWindowOpen(page: Page) {
  await page.addInitScript(() => {
    const opened: string[] = [];
    (window as unknown as { __openedWhatsApp: string[] }).__openedWhatsApp = opened;
    window.open = ((url?: string | URL) => {
      opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
}

/** URL aberta pelo botão do assistente (via `window.open`). */
async function openedWhatsAppUrl(page: Page): Promise<string> {
  const opened = await page.evaluate(
    () => (window as unknown as { __openedWhatsApp?: string[] }).__openedWhatsApp ?? [],
  );
  expect(opened).toHaveLength(1);
  return opened[0];
}

test.describe('Assistente de contato', () => {
  test('estado inicial: mensagem genérica e link direto para o WhatsApp', async ({ page }) => {
    await page.goto('/contato/');
    await page.locator('#assistente').scrollIntoViewIfNeeded();

    const message = page.getByTestId('message-preview');
    await expect(message).toHaveValue(GENERIC_INTRO);

    const submit = page.getByTestId('whatsapp-submit');
    await expect(submit).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593\?text=/);
    await expect(submit).toHaveAttribute('target', '_blank');
    await expect(submit).toHaveAttribute('rel', /noopener/);
    await expect(submit).toHaveAttribute(
      'data-analytics-event',
      'contact_assistant_whatsapp_click',
    );
  });

  test('assunto é opcional e atualiza a mensagem; pode ser removido', async ({ page }) => {
    const message = await openAssistant(page);

    await selectSubject(page, 'Sindicatura profissional');
    await expect(message).toHaveValue(
      'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre sindicatura profissional para o meu condomínio.',
    );

    await selectSubject(page, 'Conselheira profissional');
    await expect(message).toHaveValue(
      'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de entender melhor a atuação de conselheira profissional.',
    );

    await page.getByRole('button', { name: 'Remover assunto selecionado' }).click();
    await expect(message).toHaveValue(GENERIC_INTRO);
  });

  test('descrição opcional é anexada à mensagem composta', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page);

    await selectSubject(page, 'Gestão do condomínio');
    await page
      .getByLabel(DESCRIPTION_LABEL)
      .fill('Condomínio com 48 unidades, buscando síndico profissional.');

    const expected = [
      'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre a gestão do meu condomínio.',
      '',
      'Condomínio com 48 unidades, buscando síndico profissional.',
    ].join('\n');

    await expect(message).toHaveValue(expected);

    // O link visível não carrega o texto digitado; o clique abre o WhatsApp
    // com a mensagem composta.
    const submit = page.getByTestId('whatsapp-submit');
    await expect(submit).toHaveAttribute('href', 'https://wa.me/5521980409593');
    await submit.click();

    const url = new URL(await openedWhatsAppUrl(page));
    expect(url.origin + url.pathname).toBe('https://wa.me/5521980409593');
    expect(url.searchParams.get('text')).toBe(expected);
  });

  test('nenhum campo é obrigatório: o botão nunca é bloqueado', async ({ page }) => {
    const message = await openAssistant(page);

    // Sem assunto e sem descrição, o link já está disponível.
    const submit = page.getByTestId('whatsapp-submit');
    await expect(submit).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593\?text=/);

    // Preencher e limpar a descrição mantém o botão disponível.
    await page.getByLabel(DESCRIPTION_LABEL).fill('Teste');
    await page.getByLabel(DESCRIPTION_LABEL).fill('');
    await expect(message).toHaveValue(GENERIC_INTRO);
    await expect(submit).toHaveAttribute('href', /^https:\/\/wa\.me\/5521980409593\?text=/);

    // Não existe botão desabilitado nem campo marcado como inválido.
    await expect(page.locator('#assistente button[disabled]')).toHaveCount(0);
    await expect(page.locator('#assistente [aria-invalid="true"]')).toHaveCount(0);
  });

  test('a mensagem pode ser editada e recomputada antes do envio', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page);

    const custom = 'Olá! Gostaria de uma proposta para o Condomínio das Águas.';
    await page.getByLabel(MESSAGE_LABEL).fill(custom);
    await expect(message).toHaveValue(custom);

    // Edição manual não é sobrescrita ao alterar o assunto.
    await selectSubject(page, 'Sindicatura profissional');
    await expect(message).toHaveValue(custom);

    // O texto editado não vai para o href; o clique abre o WhatsApp com ele.
    const submit = page.getByTestId('whatsapp-submit');
    await expect(submit).toHaveAttribute('href', 'https://wa.me/5521980409593');
    await submit.click();
    expect(new URL(await openedWhatsAppUrl(page)).searchParams.get('text')).toBe(custom);

    // Recompor restaura a mensagem gerada a partir dos campos.
    await page.getByRole('button', { name: 'Recompor mensagem' }).click();
    await expect(message).toHaveValue(
      'Olá! Conheci a Íntegra Gestão Condominial pelo site e gostaria de conversar sobre sindicatura profissional para o meu condomínio.',
    );
    await expect(page.getByRole('button', { name: 'Recompor mensagem' })).toHaveCount(0);
  });

  test('escapa o conteúdo digitado e não persiste nada no navegador', async ({ page }) => {
    let dialogOpened = false;
    page.on('dialog', async (dialog) => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    await stubWindowOpen(page);
    const message = await openAssistant(page);
    const payload = '<script>alert("x")</script> & "aspas" \'simples\'';
    await page.getByLabel(DESCRIPTION_LABEL).fill(payload);

    await expect(message).toHaveValue(`${GENERIC_INTRO}\n\n${payload}`);
    expect(dialogOpened).toBe(false);

    // O conteúdo digitado não é escrito em nenhum href da página; só sai do
    // navegador quando o visitante abre o WhatsApp.
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(hrefs.some((href) => href.includes('alert') || href.includes('aspas'))).toBe(false);

    await page.getByTestId('whatsapp-submit').click();
    expect(new URL(await openedWhatsAppUrl(page)).searchParams.get('text')).toContain(payload);

    expect(await page.evaluate(() => window.localStorage.length)).toBe(0);
    expect(await page.evaluate(() => window.sessionStorage.length)).toBe(0);
    expect(await page.evaluate(() => document.cookie)).toBe('');
  });

  test('texto digitado nunca entra em href de link (proteção contra rastreador de cliques)', async ({
    page,
  }) => {
    await openAssistant(page);

    const marker = 'MARCADOR-PRIVADO-9F3K';
    await page.getByLabel(DESCRIPTION_LABEL).fill(marker);
    await expect(page.getByTestId('message-preview')).toHaveValue(new RegExp(marker));

    const leaked = await page.evaluate((value) => {
      const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]'));
      return anchors.filter((el) => (el.getAttribute('href') ?? '').includes(value)).length;
    }, marker);

    expect(leaked, 'o texto digitado apareceu no href de um link').toBe(0);
    await expect(page.getByTestId('whatsapp-submit')).toHaveAttribute(
      'href',
      'https://wa.me/5521980409593',
    );
  });

  test('limita o tamanho das entradas', async ({ page }) => {
    await openAssistant(page);

    await page.getByLabel(DESCRIPTION_LABEL).fill('a'.repeat(600));
    expect((await page.getByLabel(DESCRIPTION_LABEL).inputValue()).length).toBe(400);

    await page.getByLabel(MESSAGE_LABEL).fill('b'.repeat(900));
    expect((await page.getByLabel(MESSAGE_LABEL).inputValue()).length).toBe(600);
  });

  test('não realiza nenhuma requisição de rede ao preencher ou compor a mensagem', async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));

    await openAssistant(page);
    await selectSubject(page, 'Sindicatura profissional');
    await page.getByLabel(DESCRIPTION_LABEL).fill('Preciso de uma proposta para o meu condomínio.');

    await expect(page.getByTestId('message-preview')).toHaveValue(/Preciso de uma proposta/);

    const external = requests.filter(
      (url) => !url.startsWith('http://127.0.0.1:4321') && !url.startsWith('data:'),
    );
    expect(external).toEqual([]);
  });

  test('dispara o evento semântico de abertura do assistente', async ({ page }) => {
    await page.addInitScript(() => {
      const events: unknown[] = [];
      (window as unknown as { __analyticsEvents: unknown[] }).__analyticsEvents = events;
      window.addEventListener('integra:analytics', (event) => {
        events.push((event as CustomEvent).detail);
      });
    });

    await openAssistant(page);

    const events = await page.evaluate(
      () =>
        (window as unknown as { __analyticsEvents: { event: string; context: string }[] })
          .__analyticsEvents,
    );
    expect(events).toContainEqual({ event: 'contact_assistant_open', context: 'assistant' });
  });
});

test.describe('Mensagem — integridade entre prévia e WhatsApp', () => {
  const INSTAGRAM_INTRO =
    'Olá! Conheci a Íntegra Gestão Condominial pelo Instagram e gostaria de obter mais informações sobre seus serviços.';

  /** Texto efetivamente encaminhado no último clique no botão do assistente. */
  async function sentText(page: Page): Promise<string> {
    const abertas = await page.evaluate(
      () => (window as unknown as { __openedWhatsApp?: string[] }).__openedWhatsApp ?? [],
    );
    expect(abertas.length, 'o WhatsApp não foi aberto').toBeGreaterThan(0);
    return new URL(abertas[abertas.length - 1]).searchParams.get('text') ?? '';
  }

  test('composição automática com origem reconhecida usa a origem', async ({ page }) => {
    const message = await openAssistant(page, '/contato/?utm_source=instagram');

    await expect(message).toHaveValue(INSTAGRAM_INTRO);

    // Sem edição manual não há texto do visitante: o próprio href do botão
    // carrega a mensagem e é o que o navegador abre.
    const href = await page.getByTestId('whatsapp-submit').getAttribute('href');
    expect(new URL(href as string).searchParams.get('text')).toBe(INSTAGRAM_INTRO);
  });

  test('edição manual com origem reconhecida não é reescrita', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page, '/contato/?utm_source=instagram');

    const edited = 'Olá! Gostaria de falar pelo site, mas sem referência ao Instagram.';
    await page.getByLabel(MESSAGE_LABEL).fill(edited);

    await expect(message).toHaveValue(edited);
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe(edited);
  });

  test('edição manual sem origem reconhecida não é reescrita', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page);

    const edited = 'Olá! Gostaria de uma proposta para o Condomínio das Águas.';
    await page.getByLabel(MESSAGE_LABEL).fill(edited);

    await expect(message).toHaveValue(edited);
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe(edited);
  });

  test('alterar o assunto depois da edição manual não sobrescreve o texto', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page, '/contato/?utm_source=google');

    const edited = 'Mensagem escrita pelo visitante, com "pelo site" no meio.';
    await page.getByLabel(MESSAGE_LABEL).fill(edited);
    await selectSubject(page, 'Sindicatura profissional');

    await expect(message).toHaveValue(edited);
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe(edited);
  });

  test('recompor volta à composição automática com a origem', async ({ page }) => {
    const message = await openAssistant(page, '/contato/?utm_source=instagram');

    await page.getByLabel(MESSAGE_LABEL).fill('Texto provisório.');
    await selectSubject(page, 'Sindicatura profissional');
    await expect(message).toHaveValue('Texto provisório.');

    await page.getByRole('button', { name: 'Recompor mensagem' }).click();
    const esperado =
      'Olá! Conheci a Íntegra Gestão Condominial pelo Instagram e gostaria de conversar sobre sindicatura profissional para o meu condomínio.';
    await expect(message).toHaveValue(esperado);

    // Recompor volta ao estado automático: o href passa a carregar a mensagem.
    const href = await page.getByTestId('whatsapp-submit').getAttribute('href');
    expect(new URL(href as string).searchParams.get('text')).toBe(esperado);
  });

  test('acentos, emojis e quebras de linha chegam idênticos ao WhatsApp', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page, '/contato/?utm_source=linkedin');

    const edited = 'Olá! 👋\nAção, coração e ç — "aspas" & <tags>\nSegunda linha.';
    await page.getByLabel(MESSAGE_LABEL).fill(edited);

    await expect(message).toHaveValue(edited);
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe(edited);
  });

  test('mensagem no limite de caracteres chega idêntica', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page);

    await page.getByLabel(MESSAGE_LABEL).fill('á'.repeat(900));
    const exibida = await message.inputValue();
    expect(exibida).toHaveLength(600);

    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe(exibida);
  });

  test('mensagem vazia ou só com espaços chega idêntica', async ({ page }) => {
    await stubWindowOpen(page);
    const message = await openAssistant(page);

    await page.getByLabel(MESSAGE_LABEL).fill('');
    await expect(message).toHaveValue('');
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe('');

    await page.getByLabel(MESSAGE_LABEL).fill('   ');
    await expect(message).toHaveValue('   ');
    await page.getByTestId('whatsapp-submit').click();
    expect(await sentText(page)).toBe('   ');
  });

  test('o href do botão não carrega a mensagem digitada (proteção contra rastreador)', async ({
    page,
  }) => {
    await openAssistant(page, '/contato/?utm_source=instagram');

    const marcador = 'TEXTO-DO-VISITANTE-7Q2';
    await page.getByLabel(MESSAGE_LABEL).fill(marcador);
    await expect(page.getByTestId('message-preview')).toHaveValue(marcador);

    await expect(page.getByTestId('whatsapp-submit')).toHaveAttribute(
      'href',
      'https://wa.me/5521980409593',
    );
  });
});
