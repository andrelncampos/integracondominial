/**
 * Gera os ícones do site (favicon, ícones PWA, manifest) e a cópia pública da
 * logomarca usada em dados estruturados, sempre a partir do arquivo oficial
 * `src/assets/brand/Logotipo.jpeg`.
 *
 * - Favicon e apple-touch usam o selo com cantos arredondados/sangria total.
 * - `logo-integra.jpg` (512×512) é a referência estável para `Organization.logo`.
 *
 * Uso: node scripts/generate-favicons.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
await mkdir(publicDir, { recursive: true });

const source = path.resolve('src/assets/brand/Logotipo.jpeg');

/** Ícone com cantos arredondados (aba do navegador). */
async function roundedPng(size) {
  const radius = Math.round(size * 0.2);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  );
  const base = await sharp(source).resize(size, size).ensureAlpha().toBuffer();
  return sharp(base)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Ícone de sangria total (apple-touch e ícones maskable do PWA). */
async function fullBleedPng(size) {
  return sharp(source)
    .resize(size, size)
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toBuffer();
}

await writeFile(path.join(publicDir, 'favicon-32.png'), await roundedPng(32));
// Favicon de maior resolução: o Google considera ícones a partir de 48×48 e
// recomenda um múltiplo de 48 (96×96) para a aba e os resultados de busca.
await writeFile(path.join(publicDir, 'favicon-96.png'), await roundedPng(96));
await writeFile(path.join(publicDir, 'apple-touch-icon.png'), await fullBleedPng(180));
await writeFile(path.join(publicDir, 'icon-192.png'), await fullBleedPng(192));
await writeFile(path.join(publicDir, 'icon-512.png'), await fullBleedPng(512));

await writeFile(
  path.join(publicDir, 'logo-integra.jpg'),
  await sharp(source).resize(512, 512).jpeg({ quality: 88, mozjpeg: true }).toBuffer(),
);

/** Empacota o PNG 32x32 em um container ICO (PNG embutido). */
function buildIco(png) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reservado
  header.writeUInt16LE(1, 2); // tipo: ícone
  header.writeUInt16LE(1, 4); // quantidade de imagens

  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0); // largura
  entry.writeUInt8(32, 1); // altura
  entry.writeUInt8(0, 2); // paleta
  entry.writeUInt8(0, 3); // reservado
  entry.writeUInt16LE(1, 4); // planos
  entry.writeUInt16LE(32, 6); // bits por pixel
  entry.writeUInt32LE(png.length, 8); // tamanho dos dados
  entry.writeUInt32LE(22, 12); // offset dos dados

  return Buffer.concat([header, entry, png]);
}

const png32 = await readFile(path.join(publicDir, 'favicon-32.png'));
await writeFile(path.join(publicDir, 'favicon.ico'), buildIco(png32));

const manifest = {
  name: 'Íntegra Gestão Condominial',
  short_name: 'Íntegra',
  description: 'Gestão profissional de condomínios em Teresópolis, RJ.',
  lang: 'pt-BR',
  start_url: '/',
  display: 'browser',
  background_color: '#f7f7f5',
  theme_color: '#0c2842',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};

await writeFile(
  path.join(publicDir, 'site.webmanifest'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);

console.log('Ícones, manifest e logo-integra.jpg gerados em public/.');
