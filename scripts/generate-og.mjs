/**
 * Gera a imagem de compartilhamento (Open Graph / Twitter) em
 * public/og-image.png (1200×630) renderizando HTML com as fontes locais e o
 * selo oficial da marca no Chromium do Playwright.
 *
 * Uso: node scripts/generate-og.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const fontDir = path.resolve('src/assets/fonts');
const brandFile = path.resolve('src/assets/brand/Logotipo.jpeg');

const dataUri = async (file) =>
  `data:font/woff2;base64,${(await readFile(path.join(fontDir, file))).toString('base64')}`;

const inter = await dataUri('inter-latin-wght-normal.woff2');
const newsreader = await dataUri('newsreader-latin-wght-normal.woff2');
const newsreaderItalic = await dataUri('newsreader-latin-wght-italic.woff2');

// Selo oficial. O arquivo original é quadrado com fundo azul-marinho; o
// recorte circular é aplicado pelo CSS para descartar os cantos do fundo.
const logo = `data:image/jpeg;base64,${(
  await sharp(brandFile).resize(512, 512).jpeg({ quality: 86, mozjpeg: true }).toBuffer()
).toString('base64')}`;

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'Inter'; font-weight: 100 900; src: url(${inter}) format('woff2-variations'); }
  @font-face { font-family: 'Newsreader'; font-weight: 200 800; font-style: normal; src: url(${newsreader}) format('woff2-variations'); }
  @font-face { font-family: 'Newsreader'; font-weight: 200 800; font-style: italic; src: url(${newsreaderItalic}) format('woff2-variations'); }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #0C2842; color: #F7F7F5; font-family: 'Inter', sans-serif; overflow: hidden; }
  .canvas { position: relative; width: 1200px; height: 630px; display: flex; align-items: center; }
  .glow { position: absolute; inset: 0; background: radial-gradient(60% 60% at 78% 25%, rgba(36,80,111,.55), transparent 70%); }
  .content { position: relative; padding: 0 72px; width: 800px; }
  .wordmark { font-family: 'Newsreader', serif; font-weight: 500; font-size: 34px; letter-spacing: .14em; }
  .sub { margin-top: 8px; font-size: 11px; letter-spacing: .3em; text-transform: uppercase; color: #C6CED6; font-weight: 600; }
  .rule { width: 46px; height: 1px; background: #B49A78; margin: 34px 0 26px; }
  .headline { font-family: 'Newsreader', serif; font-weight: 400; font-size: 50px; line-height: 1.08; letter-spacing: -0.02em; }
  .headline em { color: #B49A78; }
  .foot { margin-top: 28px; font-size: 19px; color: #C6CED6; }
  .art { position: absolute; right: 52px; top: 50%; transform: translateY(-50%); width: 340px; height: 340px; border-radius: 50%; display: block; }
</style>
</head>
<body>
  <div class="canvas">
    <div class="glow"></div>
    <div class="content">
      <div class="wordmark">ÍNTEGRA</div>
      <div class="sub">Gestão Condominial</div>
      <div class="rule"></div>
      <div class="headline">Síndico profissional em Teresópolis, com gestão orientada pela <em>integridade</em>.</div>
      <div class="foot">Teresópolis, RJ · integracondominial.com.br</div>
    </div>
    <img class="art" src="${logo}" alt="" />
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
});
await page.screenshot({ path: path.resolve('public/og-image.png'), type: 'png' });
await browser.close();

// Reencode em paleta (256 cores): o selo oficial é fotográfico e triplica o
// PNG truecolor; a perda medida é imperceptível (diferença média < 0,3/255).
const png = await sharp(path.resolve('public/og-image.png'))
  .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
  .toBuffer();
await writeFile(path.resolve('public/og-image.png'), png);
console.log(`og-image.png gerado (${Math.round(png.length / 1024)} KB).`);
