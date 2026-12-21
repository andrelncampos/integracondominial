# Inventário de ativos

Origem, licença e finalidade de cada ativo visual, tipográfico e de ícones usado no site.

## 1. Logomarca

| Item | Situação |
|---|---|
| Logomarca oficial (edifícios, telhado, estrutura circular, azul-marinho e prata) | **FORNECIDA** em 20/12/2026: `src/assets/brand/Logotipo.jpeg` (640×640, JPEG, fundo azul-marinho) |
| Exibição no site (`src/components/layout/Logo.astro`) | selo oficial recortado em círculo (`rounded-full`) ao lado de "ÍNTEGRA" em Newsreader + "Gestão Condominial" em Inter; imagem decorativa (`alt=""`), o nome vem do texto |
| Ícones do site e ícones PWA | derivados do arquivo oficial por `scripts/generate-favicons.mjs`: `favicon.ico`, `favicon-32.png`, `favicon-96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` |
| Cópia pública para dados estruturados | `public/logo-integra.jpg` (512×512), referenciada em `Organization.logo` |
| Imagem de compartilhamento | `public/og-image.png` com o selo oficial, gerada por `scripts/generate-og.mjs` |

**Observação:** o arquivo entregue é raster (640×640). Para impressão e grandes
formatos, recomenda-se obter a versão vetorial (SVG/AI/PDF) com o responsável pela
marca. O recorte circular, os ícones e a imagem de compartilhamento são derivados
diretos do arquivo — nenhuma marca foi redesenhada.

## 2. Tipografia

| Família | Uso | Licença | Origem |
|---|---|---|---|
| **Newsreader Variable** (pesos 200–800, normal e itálico) | títulos, números editoriais | SIL Open Font License 1.1 | pacote npm `@fontsource-variable/newsreader` 5.3.1 (subset latin, WOFF2 variável) |
| **Inter Variable** (pesos 100–900) | corpo, interface, botões | SIL Open Font License 1.1 | pacote npm `@fontsource-variable/inter` 5.3.2 (subset latin, WOFF2 variável) |

Arquivos em `src/assets/fonts/`:

- `inter-latin-wght-normal.woff2` — 48 KB
- `newsreader-latin-wght-normal.woff2` — 58 KB
- `newsreader-latin-wght-italic.woff2` — 64 KB
- `LICENSE-Inter.txt`, `LICENSE-Newsreader.txt` — textos integrais das licenças OFL

As fontes são **hospedadas localmente** (sem Google Fonts/CDN). A OFL permite uso
comercial e auto-hospedagem; a atribuição é mantida nos arquivos de licença.

## 3. Iconografia

| Item | Licença | Origem |
|---|---|---|
| Lucide (`lucide-react` 1.94.0) | ISC | https://lucide.dev |

Ícones usados (todos decorativos, `aria-hidden="true"`): `MessageCircle`, `Phone`,
`MapPin`, `Star`, `ArrowRight`, `ArrowUpRight`, `ChevronRight`, `Menu`, `X`, `Plus`,
`AtSign` (Instagram), `Briefcase` (LinkedIn), `Building2`, `Users`, `ClipboardCheck`.

> Os ícones de marca (Instagram/LinkedIn) foram removidos do Lucide v1. Por isso são
> usados ícones genéricos acompanhados do rótulo textual — sem reproduzir marcas de terceiros.

## 4. Imagens e ilustrações

### 4.1 Fotografias ilustrativas (licenciadas)

| Arquivo | Origem | Autor | Licença | Finalidade |
|---|---|---|---|---|
| `src/assets/images/hero-edificio-residencial.jpg` (1400×1982) | https://unsplash.com/photos/white-modern-cement-building-under-blue-sky-RFDP7_80v5A (consulta em 20/12/2026) | Joel Filipe (@joelfilip) | Unsplash License (uso comercial gratuito, sem atribuição obrigatória) | fotografia da primeira dobra — fachada de edifício residencial contemporâneo |
| `src/assets/images/faixa-edificio-residencial.jpg` (2000×1333) | https://unsplash.com/photos/modern-apartment-building-with-balconies-and-greenery-TJsf1pMigZM (consulta em 20/12/2026) | Aalo Lens (@aalolens) | Unsplash License (uso comercial gratuito, sem atribuição obrigatória) | faixa editorial de largura total (home e `/sindico-profissional/`) |

**Regras de uso aplicadas:**

- As duas imagens são **ilustrativas** de arquitetura residencial contemporânea e **não**
  representam condomínios atendidos, clientes, escritórios ou profissionais da Íntegra.
- A faixa exibe a legenda "Imagem ilustrativa de arquitetura residencial contemporânea."
  e usa `alt=""` (decorativa); o hero usa `alt` descritivo com "imagem ilustrativa".
- Nenhuma imagem contém pessoas identificáveis, marcas de terceiros em destaque ou
  fachadas de concorrentes conhecidos.
- Otimização local via `astro:assets`: AVIF + WebP + fallback JPEG, `srcset`/`sizes`,
  dimensões explícitas; hero `eager` + `fetchpriority="high"`, faixa `lazy`.
- Arquivos originais baixados do CDN do Unsplash e armazenados no repositório — **sem
  hotlink**.

### 4.2 Ativos originais do projeto

| Ativo | Origem | Licença | Finalidade |
|---|---|---|---|
| `public/og-image.png` (1200×630) | gerada por `scripts/generate-og.mjs` (HTML + fontes locais + selo oficial renderizados no Chromium) | própria do projeto | compartilhamento Open Graph/Twitter |
| `public/favicon.ico`, `favicon-32.png`, `favicon-96.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `logo-integra.jpg` | derivados do selo oficial por `scripts/generate-favicons.mjs` | própria do projeto | ícones do site/PWA e `Organization.logo` |
| `docs/screenshots/*.jpg` e `docs/screenshots/alternativas/*.jpg` | capturas geradas por `scripts/visual-audit.mjs` e pela comparação de alternativas | própria do projeto | auditoria visual e homologação |

**Não há fotografias** de pessoas, clientes, funcionários ou instalações — nem geradas
por IA, nem de banco de imagens. Nenhum retrato fictício de Júlio ou Rosana.

### 4.3 Substituição por fotografias reais (recomendado)

Quando fotografias reais forem fornecidas pela empresa:

1. obter autorização de uso de imagem (pessoas) e do condomínio (fachadas/áreas comuns);
2. salvar em `src/assets/images/` com nome descritivo e registrar neste inventário:
   arquivo, origem, licença/autorização, finalidade;
3. substituir a foto do hero ou da faixa mantendo `Picture` com `widths`/`sizes`,
   `alt` descritivo e dimensões explícitas (o build gera AVIF/WebP automaticamente);
4. retratos de Júlio e Rosana: usar em `ProfessionalCard` (substituindo o monograma),
   com `alt` "Júlio Rebello, síndico profissional" / "Rosana Rebello, conselheira
   profissional" e autorização registrada;
5. nunca usar imagem de condomínio real para ilustrar outro condomínio.

## 5. Recursos de terceiros em tempo de execução

**Nenhum.** O site não carrega scripts, fontes, imagens, iframes ou pixels de terceiros.
Google Analytics 4 está desabilitado por padrão e, quando ativado, é o único script externo.

Os links para WhatsApp, Instagram, LinkedIn e Google são apenas âncoras — nenhuma
requisição é feita até o clique do visitante.

## 6. Software de terceiros (dependências)

Todas com licença permissiva (MIT/ISC/Apache-2.0/OFL), fixadas em `package-lock.json`.
Ver `package.json` para a lista completa. Nenhuma dependência paga ou comercial.

## 7. Restrições de uso

- A logomarca oficial é o arquivo `src/assets/brand/Logotipo.jpeg`; o selo exibido no
  site, os ícones e a imagem de compartilhamento são derivados diretos dele.
- As ilustrações originais podem ser reutilizadas livremente pela empresa.
- As fontes devem manter os arquivos de licença OFL junto ao projeto.
