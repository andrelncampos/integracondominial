# Íntegra Gestão Condominial — site institucional

Site institucional e comercial da **Íntegra Gestão Condominial** (Teresópolis, RJ),
construído com geração estática (SSG) e foco em aquisição de clientes pelo WhatsApp.

> Estado atual: **publicado e verificado em 20/12/2026** em
> https://integracondominial.com.br/ — rodada de melhorias no ar (SEO técnico/local,
> guias, conversão, privacidade e redirecionamentos canônicos ativos). As ações em contas
> externas (Google Search Console, Perfil da Empresa, Instagram, WhatsApp, LinkedIn) e as
> pendências do proprietário estão em `docs/CHECKLIST_PRE_PUBLICACAO.md` e
> `docs/CHECKLIST_PROPRIETARIO.md`.

## Objetivo

Apresentar a empresa, demonstrar competência e credibilidade, explicar os serviços e
conduzir o visitante qualificado ao WhatsApp comercial — sem backend, sem banco de
dados e sem custo adicional de infraestrutura.

## Stack

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | Astro (SSG) | 7.5.2 |
| UI interativa | React + `@astrojs/react` | 19.3.1 / 7.1.10 |
| Tipagem | TypeScript | 5.9.3 |
| Estilo | Tailwind CSS 4 (`@tailwindcss/vite`) | 4.3.5 |
| Componentes | shadcn/ui (padrão) + Radix Slot/Label | — |
| Ícones | Lucide (`lucide-react`) | 1.94.0 |
| Sitemap | `@astrojs/sitemap` | 3.7.8 |
| Testes E2E | Playwright | 1.66.1 |
| Acessibilidade | axe-core (`@axe-core/playwright`) | 4.14.1 |
| Desempenho | Lighthouse CI (`@lhci/cli`) | 0.18.0 |
| Gerenciador | npm (lock em `package-lock.json`) | 12.x |

Versões fixadas em `package.json` e `package-lock.json`. Nenhuma versão experimental.

## Pré-requisitos

- Node.js **≥ 22.23.4** (exigência do Astro 7; validado com Node 24.22.2)
- npm ≥ 9.6.5
- Navegador do Playwright: `npx playwright install chromium`
- Chrome/Chromium para o Lighthouse (ou `CHROME_PATH` apontando para um binário)

## Instalação e execução

```bash
npm install          # instalação reproduzível a partir do lock
npm run dev          # servidor de desenvolvimento em http://localhost:4321
npm run build        # gera dist/ (site estático completo)
npm run preview      # serve dist/ localmente
```

Scripts auxiliares:

```bash
npm run check        # astro check (tipos em .astro, .ts e .tsx)
npm run typecheck    # tsc --noEmit
npm run test         # Playwright (desktop + mobile)
npm run test:e2e     # apenas testes funcionais
npm run test:a11y    # apenas acessibilidade (axe)
npm run lighthouse   # Lighthouse CI (3 execuções por página)
node scripts/generate-favicons.mjs   # regenera favicons/manifest em public/
node scripts/generate-og.mjs         # regenera public/og-image.png
node scripts/visual-audit.mjs        # capturas em docs/screenshots + checagens de layout
```

## Estrutura de diretórios

```
src/
  assets/fonts/        fontes WOFF2 locais + licenças OFL
  assets/images/       fotografias ilustrativas licenciadas (hero e faixa)
  components/
    ui/                Button, ButtonLink, Input, Textarea, Label, Card, Icon (shadcn/ui adaptado)
    layout/            Header, Footer, Logo, WhatsAppFloat
    sections/          Hero, PhotoBand, Services, Values, Professionals, Reputation,
                       Steps, Faq, Cta, PageHeader, Breadcrumbs, ContactChannels,
                       ProfessionalCard, SectionHeader
    seo/               Seo, JsonLd, Analytics
    interactive/       ContactAssistant (ilha React)
  config/
    contact.ts         contato PÚBLICO (telefone/WhatsApp) — único usado no navegador
    business.ts        dados institucionais públicos (fonte única do site)
    internal.ts        dados NÃO autorizados para publicação (nunca vai ao pacote)
    site.ts            metadados, navegação e flag de analytics
  content/             serviços, valores, FAQs, etapas e guias (conteúdo estruturado)
  layouts/BaseLayout.astro, GuideLayout.astro
  lib/                 utils (cn), whatsapp (URLs/mensagens), schema (JSON-LD),
                       analytics (eventos), attribution (origem UTM)
  pages/               /, /sindico-profissional/, /conselheira-profissional/,
                       /guias/ + /guias/<slug>/, /sobre/, /contato/, /privacidade/,
                       404.astro, robots.txt.ts
  styles/              global.css, tokens.css, fonts.css
public/                favicon*, ícones, og-image.png, site.webmanifest, web.config
tests/                 e2e/ (conversão, origem, assistente, web.config, pacote), accessibility/
scripts/               geradores de ativos, auditoria visual, verificação do pacote,
                       publicação (FTPS e Web Deploy) e módulos PowerShell
docs/                  documentação técnica e de homologação
```

## Configuração institucional (fonte única)

Tudo que é fato da empresa vive em **`src/config/business.ts`**:

- nome, domínio, cidade/UF;
- profissionais (Júlio Rebello — Síndico Profissional; Rosana Rebello — Conselheira Profissional);
- Instagram, LinkedIn, perfil no Google;
- reputação (nota 5,0 · 16 avaliações · consulta em 20/12/2026).

Separação por finalidade:

| Módulo | Conteúdo | Pode ir para o navegador? |
|---|---|---|
| `src/config/contact.ts` | telefone e WhatsApp públicos | **sim** (é o único usado por componentes de navegador) |
| `src/config/business.ts` | dados institucionais públicos | sim (usado pelo site; não é importado por ilhas React) |
| `src/config/internal.ts` | dados **não autorizados** (ex.: e-mail pendente) | **não** — `scripts/verificar-dados-publicos.mjs` bloqueia a publicação se aparecer em `dist/` |
| `src/config/site.ts` | metadados, navegação, flag de analytics | sim |

Nenhuma página replica telefone, URLs ou nomes manualmente.

### Como atualizar conteúdo

| O que mudar | Onde |
|---|---|
| Telefone, WhatsApp | `src/config/contact.ts` |
| Redes, profissionais, nota do Google | `src/config/business.ts` |
| Dado ainda não público (ex.: e-mail) | `src/config/internal.ts` |
| Título/descrição padrão, imagem OG, navegação | `src/config/site.ts` |
| Serviços, valores, FAQs, etapas | `src/content/*.ts` |
| Textos longos de uma página | arquivo `.astro` da página em `src/pages/` |
| Cores, fontes, espaçamentos | `src/styles/tokens.css` |
| Regras de contato/URLs do WhatsApp | `src/lib/whatsapp.ts` |

Depois de alterar: `npm run build` e, se mudou comportamento, `npm run test`.

## Assistente de contato

Ilha React (`src/components/interactive/ContactAssistant.tsx`) hidratada com
`client:visible` na página `/contato/`. Funciona **somente no navegador**:

- **nenhum campo obrigatório**: assunto (opcional) e descrição (opcional);
- a **mensagem final é editável** antes de enviar, com "Recompor mensagem";
- a origem reconhecida entra **só na composição automática**: depois de qualquer edição
  manual o texto do visitante não é reescrito, e a mensagem enviada é exatamente a exibida;
- sem `fetch`/XHR, sem `localStorage`, sem cookies;
- limita as entradas (descrição 400, mensagem 600 caracteres) antes da prévia;
- compõe a mensagem e só abre o WhatsApp mediante clique explícito; o texto digitado nunca
  entra no `href` do botão;
- link direto de WhatsApp permanece disponível fora da ilha (funciona sem JavaScript).

## Imagens

Duas fotografias arquitetônicas **ilustrativas** licenciadas (Unsplash License), em
`src/assets/images/`, otimizadas por `astro:assets` (AVIF/WebP/JPEG, `srcset`/`sizes`):
hero (eager) e faixa editorial (lazy). A faixa traz legenda de imagem ilustrativa; nenhuma
imagem é apresentada como condomínio atendido. Origem e licença:
`docs/INVENTARIO_ATIVOS.md`.

## Publicação

O build gera `dist/` com HTML, CSS, JS, fontes, imagens otimizadas, sitemap,
`robots.txt`, 404 e `web.config` (com os redirecionamentos 301 do domínio canônico).
Basta publicar o conteúdo de `dist/` no diretório do site na hospedagem SmarterASP.NET.
O script `scripts/publicar-ftp.ps1` (ou `publicar-webdeploy.ps1`) gera, confere o pacote,
bloqueia o envio se houver dado interno no pacote, sonda o módulo IIS URL Rewrite antes de
enviar o `web.config` definitivo, guarda o `web.config` atual em `backups/`, envia e valida
por HTTP — inclusive os 301 — com rollback automático do `web.config` se a verificação
falhar. Passo a passo completo, HTTPS, rollback e validação: **`docs/DEPLOYMENT.md`**.

## Origem da visita (UTM)

`src/lib/attribution.ts` reconhece `utm_source` em uma lista fixa (`google`, `instagram`,
`linkedin`, `facebook`, `whatsapp`, `indicacao`) e ajusta a saudação dos links de
WhatsApp (“conheci pelo Instagram”). A origem acompanha a navegação interna pelo parâmetro
próprio `?origem=<fonte>` (só a fonte normalizada), preservando os demais parâmetros e o
fragmento. Sem cookies, sem armazenamento, sem identificador de visitante e sem alterar a
URL canônica. Valores desconhecidos são ignorados; sem JavaScript o site segue funcionando
com a mensagem padrão.

## Analytics e mensuração (opcional)

Desabilitado por padrão. Só ativa com `PUBLIC_ANALYTICS_ENABLED=true` **e**
`PUBLIC_GA4_MEASUREMENT_ID` válido (ver `.env.example`). Sem isso, nenhum script de
terceiros é carregado — e o site funciona integralmente.

Os CTAs já carregam `data-analytics-event`/`data-analytics-context`
(`whatsapp_cta_click`, `contact_assistant_open`, `contact_assistant_whatsapp_click`,
`google_reviews_click`, `instagram_click`) sem custo de JS; quando ativado, o GA4 recebe
apenas evento + contexto + caminho da página. Ao ativar, **desligue a medição automática
de cliques externos** (ela envia `link_url`, que inclui o texto do WhatsApp). O texto
digitado no assistente nunca é colocado em `href` de link. Indicadores e planilha manual
de acompanhamento: `docs/MENSURACAO.md` e `docs/contatos-comerciais.csv`.

## Testes

- **Playwright** (desktop 1440×900 e mobile Pixel 7): navegação, links, WhatsApp,
  conversão (CTA na dobra, sobreposição do botão flutuante), assistente, origem UTM,
  privacidade, sem-JavaScript, SEO/JSON-LD, responsividade 360–1920, console/rede e
  `web.config` (redirecionamentos canônicos).
- **axe-core** (tags WCAG 2.0/2.1/2.2 A e AA): todas as páginas, FAQ aberto e assistente hidratado.
- **Lighthouse CI**: 3 execuções por página, mobile simulado.
- **Auditoria visual**: `scripts/visual-audit.mjs` gera as capturas (360–1920) e valida
  layout, contraste, tema, medida de linha e primeira dobra.

Resultados efetivos: `docs/HOMOLOGACAO.md` · Auditoria: `docs/AUDITORIA_PREMIUM.md`.

## Limitações conhecidas

1. **Logomarca oficial em raster** (640×640 JPEG, `src/assets/brand/Logotipo.jpeg`):
   o site usa o selo oficial recortado em círculo; favicons, ícones PWA e imagem de
   compartilhamento são derivados dele. Para impressão, obter a versão vetorial.
2. **Sem retratos reais** dos profissionais: usados monogramas tipográficos; o componente
   já aceita foto (`docs/DESIGN_SYSTEM.md`).
3. **Fotos ilustrativas** de arquitetura (licenciadas), não de condomínios atendidos.
4. **E-mail institucional não publicado** — pendente de confirmação do responsável.
5. **Política de privacidade** descreve o funcionamento real do site, mas não passou
   por validação jurídica.
6. **Métricas de campo (INP/LCP reais)** não existem antes do tráfego; os números
   de desempenho são de laboratório.
7. **`is-on-https` não é auditado localmente** (servidor estático HTTP); validar em
   produção com HTTPS.
8. **Dados estruturados** usam apenas `Organization` + `areaServed` enquanto não houver
   endereço/horário confirmados (sem `LocalBusiness`/`ProfessionalService`).
9. **Redirecionamentos canônicos** dependem do módulo IIS URL Rewrite na hospedagem; a
   publicação sonda o módulo e aborta sem enviar se ele não existir.

## Documentação

- `docs/AUDITORIA_PREMIUM.md` — auditoria visual, SEO local, conversão, rubrica, planos
- `docs/DESIGN_SYSTEM.md`
- `docs/SEO.md`
- `docs/DEPLOYMENT.md`
- `docs/EVOLUCAO_ARQUITETURAL.md`
- `docs/INVENTARIO_ATIVOS.md`
- `docs/MENSURACAO.md`
- `docs/HOMOLOGACAO.md`
- `docs/CHECKLIST_PRE_PUBLICACAO.md`
- `docs/CHECKLIST_PROPRIETARIO.md` — guia simplificado para o proprietário
- `docs/FORMULARIO_PROFISSIONAIS.md` — dados e fotos a confirmar
- `docs/contatos-comerciais.csv` — planilha de acompanhamento comercial
