import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { dadosProibidos, varrerPacote } from '../../scripts/verificar-dados-publicos.mjs';
import { internal } from '../../src/config/internal';

/**
 * Proteção contra exposição de dados institucionais não autorizados.
 *
 * O teste varre TODO o pacote `dist/` (HTML, JS, JSON, CSS, texto) procurando
 * os valores declarados em `src/config/internal.ts`. A lista de dados
 * proibidos fica fora dos módulos distribuídos ao navegador, e uma falha
 * informa apenas a categoria e o arquivo — nunca o valor.
 */
const DIST_DIR = path.resolve('dist');

test.describe('pacote público — dados internos não podem vazar', () => {
  test('a lista de dados proibidos vem de src/config/internal.ts e não é vazia', async () => {
    const proibidos = await dadosProibidos();
    expect(proibidos.length).toBeGreaterThan(0);
    // Sanidade: o dado existe na configuração interna (o teste não é vazio).
    expect(internal.contactEmail.address.length).toBeGreaterThan(6);
  });

  test('nenhum dado interno aparece em dist/ (HTML, JS, JSON, CSS)', async () => {
    const proibidos = await dadosProibidos();
    const { arquivos, achados } = varrerPacote(DIST_DIR, proibidos);

    expect(arquivos, 'pacote dist/ vazio — rode npm run build').toBeGreaterThan(10);

    // A mensagem de falha identifica apenas categoria e arquivo.
    const resumo = achados.map((achado) => `${achado.categoria} em ${achado.arquivo}`);
    expect(resumo, 'dado interno encontrado no pacote público').toEqual([]);
  });

  test('o e-mail não confirmado não está no bundle do assistente nem nos HTMLs', () => {
    const email = internal.contactEmail.address;
    const html = readFileSync(path.join(DIST_DIR, 'contato/index.html'), 'utf8');
    expect(html.includes(email)).toBe(false);
    expect(html.includes('mailto:')).toBe(false);
  });

  test('o JavaScript do assistente usa apenas os dados públicos de contato', async () => {
    const { publicContact } = await import('../../src/config/contact');
    const proibidos = await dadosProibidos();
    const { achados } = varrerPacote(DIST_DIR, proibidos);
    expect(achados).toEqual([]);

    // Sanidade do outro lado: o WhatsApp público continua presente no pacote.
    const contato = readFileSync(path.join(DIST_DIR, 'contato/index.html'), 'utf8');
    expect(contato).toContain(publicContact.whatsappBaseUrl);
  });
});
