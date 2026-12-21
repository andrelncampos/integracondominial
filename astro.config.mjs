import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Configuração do site institucional da Íntegra Gestão Condominial.
 *
 * - Geração estritamente estática (SSG): todo o conteúdo é pré-renderizado no build.
 * - `build.format: 'directory'` + `trailingSlash: 'always'`: cada rota vira
 *   `<rota>/index.html`, compatível com IIS/hospedagem compartilhada sem URL Rewrite.
 * - `site` é a origem canônica usada em canonical, sitemap e dados estruturados.
 */
export default defineConfig({
  site: 'https://integracondominial.com.br',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    react(),
    sitemap({
      // A página 404 não deve ser indexada nem entrar no sitemap.
      filter: (page) => !page.includes('/404'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
