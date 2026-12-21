/**
 * Auditoria visual e de layout:
 *  - gera capturas de tela em docs/screenshots/ (360, 390, 768, 1024, 1440 e 1920 px);
 *  - verifica programaticamente fontes carregadas, texto cortado, overflow,
 *    presença de CTAs, comprimento de linha, primeira dobra e peso de imagens;
 *  - confere o contraste dos pares de cores do Design System.
 *
 * Uso: node scripts/visual-audit.mjs
 * Requer build prévio (dist/) — o script inicia e encerra o `astro preview`.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const PORT = 4500;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.resolve('docs/screenshots');

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/sindico-profissional/', name: 'sindico-profissional' },
  { path: '/conselheira-profissional/', name: 'conselheira-profissional' },
  { path: '/guias/', name: 'guias' },
  { path: '/guias/quanto-custa-sindico-profissional/', name: 'guia-custo' },
  { path: '/guias/troca-de-gestao-condominial/', name: 'guia-troca' },
  { path: '/sobre/', name: 'sobre' },
  { path: '/contato/', name: 'contato' },
  { path: '/privacidade/', name: 'privacidade' },
];

const VIEWPORTS = [
  { width: 320, height: 720, label: '320' },
  { width: 360, height: 800, label: '360' },
  { width: 390, height: 844, label: '390' },
  { width: 768, height: 1024, label: '768' },
  { width: 1024, height: 768, label: '1024' },
  { width: 1440, height: 900, label: '1440' },
  { width: 1920, height: 1080, label: '1920' },
];

const CAPTURE_WIDTHS = [320, 360, 390, 768, 1024, 1440];

/** Pares de cores do Design System que precisam de contraste AA. */
const CONTRAST_PAIRS = [
  { name: 'foreground sobre background', fg: '#101e29', bg: '#f7f7f5', min: 4.5 },
  { name: 'foreground sobre surface', fg: '#101e29', bg: '#ffffff', min: 4.5 },
  { name: 'muted-foreground sobre background', fg: '#4c5b67', bg: '#f7f7f5', min: 4.5 },
  { name: 'muted-foreground sobre surface', fg: '#4c5b67', bg: '#ffffff', min: 4.5 },
  { name: 'accent-text sobre background', fg: '#7d684e', bg: '#f7f7f5', min: 4.5 },
  { name: 'accent-text sobre surface', fg: '#7d684e', bg: '#ffffff', min: 4.5 },
  { name: 'foreground claro sobre navy-800', fg: '#f7f7f5', bg: '#0c2842', min: 4.5 },
  { name: 'muted-foreground claro sobre navy-800', fg: '#c6ced6', bg: '#0c2842', min: 4.5 },
  { name: 'accent-text escuro sobre navy-800', fg: '#b49a78', bg: '#0c2842', min: 4.5 },
  { name: 'champanhe em botão accent', fg: '#081c30', bg: '#b49a78', min: 4.5 },
  { name: 'branco em botão primary', fg: '#ffffff', bg: '#0c2842', min: 4.5 },
  { name: 'prata clara sobre overlay escuro', fg: '#d9dadd', bg: '#0c2842', min: 4.5 },
  { name: 'erro sobre surface', fg: '#a3231f', bg: '#ffffff', min: 4.5 },
  { name: 'foco (ring) sobre surface', fg: '#9a8163', bg: '#ffffff', min: 3 },
];

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [light, dark] = a > b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

async function startPreview() {
  const child = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['astro', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--force'],
    { stdio: 'ignore', shell: true },
  );

  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return child;
    } catch {
      // servidor ainda subindo
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  child.kill();
  throw new Error('astro preview não iniciou a tempo');
}

const contrastReport = CONTRAST_PAIRS.map((pair) => {
  const ratio = contrastRatio(pair.fg, pair.bg);
  return { ...pair, ratio, ok: ratio >= pair.min };
});

await mkdir(OUT_DIR, { recursive: true });

const preview = await startPreview();
const browser = await chromium.launch();
const findings = [];
const screenshots = [];
const metrics = [];

try {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      isMobile: viewport.width < 768,
      hasTouch: viewport.width < 768,
    });
    const page = await context.newPage();

    for (const item of PAGES) {
      await page.goto(`${BASE}${item.path}`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);

      // Verificações programáticas em todas as larguras.
      const audit = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;

        const clipped = Array.from(document.querySelectorAll('h1, h2, h3, p, a, span'))
          .filter((el) => {
            const style = window.getComputedStyle(el);
            if (style.overflow !== 'visible' || style.textOverflow === 'ellipsis') return false;
            return el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0;
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}: ${(el.textContent ?? '').trim().slice(0, 40)}`);

        // Comprimento de linha dos parágrafos de texto corrido (alvo: até ~80 caracteres).
        const proseLines = Array.from(document.querySelectorAll('main p'))
          .map((el) => {
            const style = window.getComputedStyle(el);
            const fontSize = parseFloat(style.fontSize);
            const width = el.getBoundingClientRect().width;
            const text = (el.textContent ?? '').trim();
            if (fontSize < 15 || text.length < 80 || width === 0) return null;
            return Math.round(width / (fontSize * 0.5));
          })
          .filter((value) => value !== null);

        const maxCharsPerLine = proseLines.length ? Math.max(...proseLines) : 0;

        const heroCta = document.querySelector('main a[href^="https://wa.me/"]');
        const heroCtaInFold = heroCta
          ? (() => {
              const rect = heroCta.getBoundingClientRect();
              return rect.top >= 0 && rect.bottom <= window.innerHeight;
            })()
          : false;

        const imageBytes = performance
          .getEntriesByType('resource')
          .filter(
            (entry) => entry.initiatorType === 'img' || /\.(avif|webp|jpe?g|png)$/i.test(entry.name),
          )
          .reduce((total, entry) => total + (entry.transferSize || 0), 0);

        return {
          overflow,
          clipped,
          fontsInter: document.fonts.check('16px "Inter Variable"'),
          fontsNewsreader: document.fonts.check('16px "Newsreader Variable"'),
          h1Count: document.querySelectorAll('h1').length,
          ctaVisible: Array.from(document.querySelectorAll('a[href^="https://wa.me/"]')).some(
            (el) => {
              const rect = el.getBoundingClientRect();
              const style = window.getComputedStyle(el);
              return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
            },
          ),
          heroCtaInFold,
          maxCharsPerLine,
          imageKb: Math.round(imageBytes / 1024),
          theme: {
            bodyBg: getComputedStyle(document.body).backgroundColor,
            bodyFont: getComputedStyle(document.body).fontFamily,
            h1Font: document.querySelector('h1')
              ? getComputedStyle(document.querySelector('h1')).fontFamily
              : '',
          },
        };
      });

      if (audit.overflow > 1) findings.push(`${item.path} @${viewport.width}: overflow horizontal de ${audit.overflow}px`);
      if (audit.clipped.length) findings.push(`${item.path} @${viewport.width}: texto cortado → ${audit.clipped.join(' | ')}`);
      if (!audit.fontsInter || !audit.fontsNewsreader) findings.push(`${item.path} @${viewport.width}: fonte local não carregada`);
      if (audit.h1Count !== 1) findings.push(`${item.path} @${viewport.width}: ${audit.h1Count} h1`);
      if (!audit.ctaVisible) findings.push(`${item.path} @${viewport.width}: nenhum CTA de WhatsApp visível`);
      if (audit.maxCharsPerLine > 90) findings.push(`${item.path} @${viewport.width}: linha com ~${audit.maxCharsPerLine} caracteres (alvo ≤ 80)`);

      // Design System aplicado de fato no CSS renderizado.
      if (audit.theme.bodyBg !== 'rgb(247, 247, 245)') findings.push(`${item.path}: fundo do body fora do token (${audit.theme.bodyBg})`);
      if (!audit.theme.bodyFont.includes('Inter Variable')) findings.push(`${item.path}: fonte do corpo não é Inter Variable (${audit.theme.bodyFont})`);
      if (!audit.theme.h1Font.includes('Newsreader Variable')) findings.push(`${item.path}: fonte do H1 não é Newsreader Variable (${audit.theme.h1Font})`);

      if (viewport.width === 1440 || viewport.width === 390) {
        metrics.push({
          page: item.path,
          width: viewport.width,
          charsPerLine: audit.maxCharsPerLine,
          imageKb: audit.imageKb,
          heroCtaInFold: audit.heroCtaInFold,
        });
      }

      // Capturas: todas as páginas em 360/390/768/1024/1440; home também em 1920.
      const shouldCapture =
        CAPTURE_WIDTHS.includes(viewport.width) ||
        (item.path === '/' && viewport.width === 1920);

      if (shouldCapture) {
        const file = `${item.name}-${viewport.label}.jpg`;
        const buffer = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 74 });
        await sharp(buffer).toFile(path.join(OUT_DIR, file));

        const stats = await sharp(buffer).stats();
        const isBlank = stats.channels.every((channel) => channel.stdev < 1);
        if (isBlank) findings.push(`captura em branco: ${file}`);

        screenshots.push({ file, bytes: buffer.length, width: viewport.width });
      }
    }

    await context.close();
  }
} finally {
  await browser.close();
  preview.kill();
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(preview.pid), '/f', '/t'], { stdio: 'ignore' });
  }
  // Garante que o servidor de preview do Astro seja encerrado (lock por projeto).
  spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'preview', 'stop'], {
    stdio: 'ignore',
    shell: true,
  });
}

const contrastFailures = contrastReport.filter((pair) => !pair.ok);

console.log('\n=== Contraste dos tokens (WCAG) ===');
for (const pair of contrastReport) {
  console.log(`${pair.ok ? 'OK  ' : 'FALHA'} ${pair.ratio.toFixed(2)}:1 (mín ${pair.min}) — ${pair.name}`);
}

console.log('\n=== Métricas de composição (1440 e 390) ===');
for (const metric of metrics) {
  console.log(
    `${metric.page} @${metric.width}: ~${metric.charsPerLine} caracteres/linha · imagens ${metric.imageKb} KB · CTA na dobra: ${metric.heroCtaInFold ? 'sim' : 'não'}`,
  );
}

console.log('\n=== Capturas geradas ===');
for (const shot of screenshots) {
  console.log(`${shot.file} (${shot.width}px, ${Math.round(shot.bytes / 1024)} KB)`);
}

console.log('\n=== Achados de layout ===');
if (findings.length === 0) {
  console.log('Nenhum achado.');
} else {
  for (const finding of findings) console.log(`- ${finding}`);
}

if (contrastFailures.length > 0 || findings.length > 0) {
  process.exitCode = 1;
}
