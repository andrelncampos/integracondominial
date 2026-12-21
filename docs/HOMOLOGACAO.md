# Relatório de homologação

Data da execução: **20/12/2026** · Ambiente: Windows, Node 24.22.2, npm 12.2.0,
Chromium (Playwright), Lighthouse CI sobre `dist/` local.

> Escopo: **conclusão técnica** da rodada de melhorias (SEO técnico e local, conteúdo,
> conversão, privacidade, redirecionamentos canônicos e testes).
> O site está **publicado** em `https://integracondominial.com.br/`; esta rodada ainda
> depende de nova publicação — ver `docs/CHECKLIST_PRE_PUBLICACAO.md`.
> A **homologação comercial** (dados confirmados pelo proprietário) continua pendente.

## 1. Funcionalidades implementadas

- Site estático (SSG) com 9 páginas públicas + página 404 (`noindex`, status 404).
- Design System próprio (tokens, tipografia, componentes, estados, tema claro/escuro local).
- Header fixo com navegação desktop e menu mobile nativo (`<details>`, funciona sem JS);
  CTA do cabeçalho identificado como WhatsApp.
- Primeira dobra editorial com fotografia arquitetônica ilustrativa (AVIF/WebP), marca,
  serviço, localidade, profissionais nomeados, CTA principal, linha de contato pelo
  WhatsApp e nota do Google datada.
- Faixa fotográfica de largura total (`PhotoBand`) com legenda de imagem ilustrativa.
- Serviços em lista editorial numerada; profissionais em blocos com régua superior
  (componente aceita retrato real; monograma é o fallback); reputação em faixa `border-y`;
  valores, etapas e FAQ.
- **Área editorial** `/guias/` com dois guias (custo do síndico profissional e troca de
  gestão), layout próprio (`GuideLayout`) reutilizando o Design System.
- CTAs de WhatsApp centralizados com mensagem codificada por contexto e CTA no cabeçalho
  das páginas comerciais; `/contato/` com CTA direta de WhatsApp na primeira dobra.
- Assistente de contato (ilha React `client:visible`): assunto e descrição **opcionais**,
  nenhum campo obrigatório, mensagem **editável** com "Recompor", abertura do WhatsApp
  mediante ação explícita — 100% local; o texto digitado nunca entra em `href` de link.
- Botão flutuante de WhatsApp em telas pequenas, com `env(safe-area-inset-*)`.
- **Origem da visita**: `utm_source` reconhecido em lista permitida ajusta a saudação do
  WhatsApp, sem cookies/armazenamento e sem alterar a canonical.
- Eventos semânticos de conversão no HTML (`data-analytics-*`), sem JS quando o analytics
  está desligado.
- SEO técnico: metadados únicos, canonical, Open Graph/Twitter, JSON-LD factual, sitemap,
  robots.txt, favicon 96×96.
- `web.config` com redirecionamentos 301 do domínio canônico (IIS URL Rewrite), 404
  personalizado com status 404, MIME e cache.
- Analytics opcional (GA4) desligado por padrão; texto digitado protegido contra medição
  automática de cliques externos.
- Página de privacidade fiel ao funcionamento real do site (inclui UTM e o assistente).

## 2. Páginas implementadas

| URL | Arquivo gerado | Observação |
|---|---|---|
| `/` | `dist/index.html` | hero, serviços, faixa fotográfica, profissionais, reputação, valores, etapas, guias, FAQ, CTA |
| `/sindico-profissional/` | `dist/sindico-profissional/index.html` | CTA no cabeçalho + reputação, conteúdo, contribuições, faixa, decisão em assembleia, proposta, escopo/transição com links aos guias, etapas, FAQ, CTA |
| `/conselheira-profissional/` | `dist/conselheira-profissional/index.html` | CTA no cabeçalho + conteúdo cauteloso + bloco de Rosana + escopo + FAQ + CTA |
| `/guias/` | `dist/guias/index.html` | índice editorial |
| `/guias/quanto-custa-sindico-profissional/` | `dist/guias/quanto-custa-sindico-profissional/index.html` | fatores de preço, o que está incluído, como comparar propostas |
| `/guias/troca-de-gestao-condominial/` | `dist/guias/troca-de-gestao-condominial/index.html` | documentos, assembleia, passagem de acessos, comunicação |
| `/sobre/` | `dist/sobre/index.html` | CTA no cabeçalho, marca, proposta, região, canais, valores, profissionais, CTA |
| `/contato/` | `dist/contato/index.html` | CTA de WhatsApp no cabeçalho + canais + WhatsApp direto + assistente |
| `/privacidade/` | `dist/privacidade/index.html` | política fiel ao funcionamento (assistente, UTM e eventos) |
| `/404.html` | `dist/404.html` | mensagem, link para início e contato |

## 3. Dependências e versões

astro 7.5.2 · @astrojs/react 7.1.10 · react/react-dom 19.3.1 · @astrojs/sitemap 3.7.8 ·
tailwindcss + @tailwindcss/vite 4.3.5 · lucide-react 1.94.0 · typescript 5.9.3 ·
@astrojs/check 0.9.12 · @playwright/test 1.66.1 · @axe-core/playwright 4.14.1 ·
@lhci/cli 0.18.0 · class-variance-authority 0.7.1 · clsx 2.1.1 · tailwind-merge 3.7.3 ·
@radix-ui/react-slot 1.5.4 · @radix-ui/react-label 2.1.21 ·
@fontsource-variable/inter 5.3.2 · @fontsource-variable/newsreader 5.3.1 ·
sharp 0.35.6 (transitiva).

Instalação reproduzível via `package-lock.json` (`npm ci`). Nenhuma versão experimental.
Nenhuma dependência nova foi adicionada na auditoria premium.

## 4. Testes executados e resultados efetivos

### 4.1 Verificação de tipos

| Comando | Resultado |
|---|---|
| `npx astro check` | **0 erros, 0 avisos, 0 dicas** (78 arquivos) |
| `npx tsc --noEmit` | **0 erros** |

### 4.2 Build

| Item | Resultado |
|---|---|
| `npm run build` | **10 páginas** geradas + `robots.txt` + `sitemap-index.xml`/`sitemap-0.xml` |
| CSS | ~35 KB bruto · **~7 KB gzip** |
| JS na home e páginas internas | **0 KB** (apenas JSON-LD e dois scripts inline pequenos: origem e botão flutuante) |
| JS em `/contato/` | ~82 KB gzip (ilha `client:visible`) |
| Fontes | 3 arquivos WOFF2 locais (48/58/64 KB), subset latin |
| Imagens geradas | AVIF + WebP + JPEG em `srcset` (hero 480–1200w; faixa 640–1600w) |
| Favicons | `favicon.ico`, `favicon-32.png`, **`favicon-96.png`**, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` |
| Dados internos no pacote | **nenhum** (`scripts/verificar-dados-publicos.mjs`: 19 arquivos de texto verificados) |

### 4.3 Playwright (desktop 1440×900 + mobile Pixel 7)

`npx playwright test` → **306 passaram, 20 ignorados (específicos do outro viewport), 0 falharam.**

Cobertura:

- **Navegação/estrutura**: status 200, um `<h1>`, landmarks, menu desktop, menu mobile
  (clique e teclado), `aria-current`, skip link, 404 com status 404 e links de saída,
  todos os links internos retornam 200, URLs com barra final.
- **Links**: todo CTA de WhatsApp aponta para `https://wa.me/5521980409593` com
  `target="_blank"`, `rel="noopener noreferrer"` e mensagem codificada; canais oficiais
  corretos; ausência de `negocio.site`, "JR Síndico", links `http://` e do e-mail não
  confirmado.
- **Conversão** (`tests/e2e/conversion.spec.ts`): CTA principal visível na primeira dobra;
  marca, serviço, localidade, profissionais e CTA na dobra; CTA visível na dobra em todas
  as páginas comerciais; CTA de WhatsApp na primeira dobra de `/contato/`; primeira dobra
  cita WhatsApp; CTA do cabeçalho identifica o WhatsApp; CTA + reputação em
  `/sindico-profissional/` sem passar pela home; link direto fora do assistente; botão
  flutuante percorrido em 320/360/390 px e em todas as posições de rolagem de 4 páginas,
  sem cobrir nenhum link/botão/campo, e visível quando não há obstrução; atributos de
  evento e ausência de scripts de terceiros; encadeamento comercial entre páginas.
- **Assistente de contato**: estado inicial; assunto opcional e removível; descrição
  opcional; **nenhum campo obrigatório**; mensagem editável + recompor; limites 400/600;
  escape de HTML sem execução de script; **zero requisições de rede**; nada em
  `localStorage`/`sessionStorage`/cookies; evento `contact_assistant_open`; **texto
  digitado nunca aparece em `href`** e a mensagem completa é aberta via `window.open`;
  **integridade da mensagem** (8 testes novos): composição automática com origem, edição
  manual com e sem origem, mensagem editada contendo “pelo site”, troca de assunto após
  edição, recompor, acentos/emojis/quebras de linha, limite de 600 caracteres e mensagem
  vazia/só espaços — sempre com o texto decodificado do WhatsApp igual ao exibido.
- **Origem (UTM)** (`tests/e2e/attribution.spec.ts`, 18 testes): saudação padrão sem UTM;
  origem reconhecida personaliza todos os links e não altera canonical/OG; normalização;
  valor desconhecido/malicioso ignorado; nada armazenado; **jornadas completas** Instagram
  → home → sindicatura → WhatsApp, Google → home → guias → contato, LinkedIn → sobre →
  contato → assistente; prioridade do `utm_source` sobre `origem`; `origem` inválida
  ignorada; parâmetros e fragmento preservados; links externos e estáticos sem `origem`;
  sitemap sem `origem`; comportamento sem JavaScript.
- **Pacote público** (`tests/e2e/public-bundle.spec.ts`): varredura de todo o `dist/` à
  procura dos valores de `src/config/internal.ts` (mais as formas codificadas), com falha
  que informa apenas categoria e arquivo.
- **Sem JavaScript**: conteúdo, navegação, contato, FAQ (`<details>`), link direto de
  WhatsApp e assistente pré-preenchido com link funcional; metadados e canonical presentes.
- **SEO**: título/descrição/canonical/OG/Twitter/robots por página; **títulos e descrições
  únicos**; ausência de `meta keywords`; favicon 96×96 declarado e servido; JSON-LD válido
  com `Organization`/`WebSite`/`WebPage`/`Person`/`Service`/`BreadcrumbList`; ausência de
  `Review`/`AggregateRating`, de `LocalBusiness`/`ProfessionalService`/`address` e de
  propriedades inventadas; `sameAs` da organização (Instagram + Google) e LinkedIn apenas
  no `Person` de Júlio; sitemap com todas as páginas (sem 404); robots apontando o
  sitemap; `og-image.png` 1200×630; imagens com `alt`, `width`/`height` e carregamento
  adequados.
- **`web.config`** (`tests/e2e/deploy-config.spec.ts`, 17 testes): estrutura (5 regras,
  destino sempre no domínio oficial, `appendQueryString`, 404/MIME/cache, pacote idêntico)
  e **simulação do URL Rewrite** — um interpretador avalia as regras do arquivo contra
  `dist/`: precedência e `stopProcessing` de `/.well-known/` (em HTTP e HTTPS), HTTP→HTTPS,
  `www`, endereço temporário, `/index.html` e `/pasta/index.html`, barra final, query
  preservada, estáticos, 404 e ausência de loops (máximo 2 saltos).
- **Responsividade**: sem rolagem horizontal em **320**/360/390/768/1024/1440/1920 px em
  todas as páginas; alternância de menu no breakpoint; botão flutuante só em telas
  pequenas; alvos de toque ≥ 24 px.
- **Saúde de execução**: sem erros de console, exceções, requisições com falha ou
  requisições externas em nenhuma página.

### 4.4 Acessibilidade (axe-core, tags WCAG 2.0/2.1/2.2 A e AA)

- **0 violações** nas 9 páginas (desktop e mobile).
- **0 violações** com o FAQ aberto e com o assistente hidratado e preenchido.
- Hierarquia de headings sem saltos; campos com rótulo associado; grupo de assunto com
  `legend`; fluxo de teclado e foco visível (inclusive nos chips de assunto) verificados.
- Contraste dos tokens (calculado em `scripts/visual-audit.mjs`):
  `foreground/background` 15,79:1 · `muted-foreground/background` 6,53:1 ·
  `accent-text/background` 4,94:1 · `accent-text/surface` 5,30:1 ·
  `accent-text` em fundo navy 5,60:1 · `silver-300` sobre navy 10,75:1 ·
  texto de erro 7,45:1 · foco 3,69:1 (mínimo 3:1).

### 4.5 Auditoria visual

`node scripts/visual-audit.mjs`:

- **43 capturas** em `docs/screenshots/`: 9 páginas em 360, 390, 768, 1024 e 1440 px, mais
  a home em 1920 px; e 4 capturas da comparação de alternativas em
  `docs/screenshots/alternativas/`.
- **Nenhum achado** de layout: sem overflow horizontal, sem texto cortado, fontes locais
  carregadas, um `<h1>` por página, CTA de WhatsApp visível, tema aplicado (fundo,
  Inter no corpo, Newsreader no H1), medida de linha ≤ ~82 caracteres (heurística).

> **Limitação honesta:** as capturas foram verificadas por checagens programáticas e por
> auditoria axe; **não houve inspeção visual humana/por modelo multimodal** nesta execução.
> As imagens estão disponíveis em `docs/screenshots/` para revisão do proprietário.

### 4.6 Lighthouse CI (mobile simulado, mediana de 3 execuções por página)

**Build final (20/12/2026):**

| Página | Acessibilidade | Best Practices | SEO | LCP | CLS |
|---|---|---|---|---|---|
| 9 páginas públicas | **100** | **100** | **100** | 1,38–1,54 s | 0,000–0,003 |

**Performance — medição comprometida pelo ambiente, não pelo site.** Nesta execução a
categoria Performance caiu para 60–67, com TBT de 5,4–9,4 s. A causa foi isolada:

- o antivírus desta máquina injeta `kaspersky-labs.com/.../main.js` em toda página aberta
  no Chromium usado pelo Lighthouse;
- uma página trivial (`<!doctype html>…<h1>ping</h1>`, sem JavaScript) obteve **perf 0,63 ·
  TBT 6,5–9,3 s · uma tarefa “Unattributable” de 8–10 s** na mesma máquina e no mesmo
  momento — o mesmo artefato, sem relação com o projeto;
- removendo do `index.html` os dois scripts inline do site o resultado não mudou (8,4 s),
  confirmando que a tarefa não vem do código do site;
- em Chromium sem a injeção (Playwright), com CPU 4× mais lenta, a página inicial teve
  **0 long tasks (TBT ≈ 0 ms)** e `/contato/` **1 long task (TBT ≈ 98 ms)**, com LCP de
  0,26–0,34 s em servidor local (sem throttling de rede).

A execução anterior (17:15, build anterior, mesma máquina) havia dado
**100/100/100/100 nas 9 páginas**, com TBT 0 ms; naquela coleta o script do antivírus era
bloqueado por `blockedUrlPatterns`. O bloqueio não é mais suficiente para evitar a tarefa
do antivírus.

**Conclusão honesta:** SEO, Acessibilidade e Boas Práticas permanecem **100** nas 9
páginas; LCP e CLS seguem dentro da meta. A categoria Performance **não pôde ser medida
com fidelidade neste ambiente** — a execução anterior e a medição direta de long tasks
indicam desempenho equivalente ao anterior, mas não há pontuação Lighthouse de Performance
válida para este build nesta máquina.

**Condições e ressalvas da medição:**

1. Métricas de **laboratório** (Lighthouse com throttling simulado). **Não há dados de
   campo** (INP, LCP real) sem tráfego — TBT não é INP.
2. `is-on-https` foi **omitido** da coleta porque o LHCI serve `dist/` por HTTP local.
   Deve ser validado em produção com HTTPS (checklist).
3. Orçamentos de engenharia: JS inicial próprio ~82 KB gzip (meta ≤ 120 KB) ✔ ·
   CSS ~7 KB gzip (meta ≤ 40 KB) ✔ · primeira dobra bem abaixo de 500 KB ✔.

## 5. Problemas encontrados e corrigidos

**Implementação original (mantidos):**

| Problema | Correção |
|---|---|
| Ícones de marca (`Instagram`, `Linkedin`) não existem no Lucide v1 → build falhava | troca por `AtSign`/`Briefcase` com rótulo textual |
| Eyebrows em `champagne-600` reprovavam contraste AA em fundo claro | token semântico `--accent-text` (champagne-700 no claro, 500 no escuro) |
| `aria-label` do logo divergia do texto visível | nome acessível passou a ser o texto visível |
| Overflow horizontal em 360 px em `/sobre/` e `/contato/` | `min-w-0` nas colunas de grid + `wrap-anywhere` nos textos de canal |
| Botão do assistente cortava o texto em 360 px | `whitespace-normal`, `h-auto`, `py-3` |
| Hidratação da ilha podia não ser detectada em testes paralelos | testes aguardam a remoção do atributo `ssr` do `astro-island` |
| `locator('header')` ambíguo | seletor `body > header` |
| JSON-LD de `/sobre/` e `/contato/` usam `AboutPage`/`ContactPage` | teste aceita `WebPage` ou subtipo |

**Auditoria premium (novos):**

| Problema | Correção |
|---|---|
| Primeira dobra sem fotografia e H1 de 4 linhas (316 px) | hero editorial 7/5 com fotografia AVIF e H1 de 3 linhas (237 px desktop / 126 px mobile) |
| Reputação do Google fora da dobra (top 999 px) | nota 5,0 · 16 avaliações datada na primeira dobra e no cabeçalho de `/sindico-profissional/` |
| Profissionais não nomeados na dobra | Júlio e Rosana nomeados sob o texto de apoio do hero |
| Grids uniformes de cards (3 serviços, 2 profissionais, 4 contribuições) | lista editorial numerada, blocos com régua superior, faixa `border-y` |
| Linhas de até ~117 caracteres | `.prose-editorial` em `68ch`, `max-w-prose` em FAQ/reputação/valores, `/privacidade/` em `max-w-2xl` |
| Assistente com 4 campos e CTA bloqueável; mensagem não editável | assunto e descrição opcionais, nenhum campo obrigatório, mensagem editável com recompor |
| `Organization` + `ProfessionalService` sem endereço confirmado; LinkedIn pessoal no `sameAs` da organização | `Organization` + `areaServed`; LinkedIn apenas no `Person` de Júlio |
| Títulos sem localidade em 3 páginas; unicidade não testada | títulos revisados e teste de unicidade de títulos/descrições |
| Página de sindicatura sem conteúdo de decisão | seções de assembleia e de preparação da proposta; FAQ de custo |
| Sem eventos/indicadores de conversão | eventos semânticos + `docs/MENSURACAO.md` |
| Sem testes de conversão | `tests/e2e/conversion.spec.ts` |
| Capturas só em 390/1440 | 31 capturas em 360/390/768/1024/1440 (+1920 home) |

**Rodada de aprimoramento (novos):**

| Problema | Correção |
|---|---|
| Home e `/sindico-profissional/` disputavam “síndico profissional em Teresópolis” | home passa a mirar *gestão condominial em Teresópolis*; sindicatura mantém a intenção de contratação |
| `/contato/` sem CTA de WhatsApp na primeira dobra (mobile) | CTA primária no cabeçalho da página + link para os canais |
| CTA do cabeçalho não deixava claro que abre o WhatsApp | texto “Falar no WhatsApp” + linha de contato no hero |
| HTTP, `www`, endereço temporário e `/index.html` entregavam 200 com o mesmo conteúdo | bloco `<rewrite>` no `web.config` com 301 para o domínio oficial (destino fixo, query preservada, `/.well-known` fora) |
| Nenhuma verificação de disponibilidade do URL Rewrite antes de depender dele | sondagem isolada (`__integra-probe/`) no script de publicação; aborta sem enviar se o módulo faltar |
| Script de publicação não conferia redirecionamentos | `Invoke-VerificacaoRedirecionamentos` (HTTP→HTTPS, `www`, `/index.html`, query e URL temporária) |
| Favicon principal em 32×32 | `favicon-96.png` gerado e declarado |
| Sem conteúdo informacional para dúvidas de decisão | área `/guias/` com dois guias e links internos |
| Risco de o GA4 capturar o texto digitado no assistente (`link_url`) | texto do visitante nunca vai para `href`; clique abre via `window.open`; documentação da configuração segura do GA4 |
| Origem dos contatos sem sinal no WhatsApp | `utm_source` reconhecido em lista permitida ajusta a saudação (sem cookies/storage) |
| Componente de profissional sem suporte a foto real | prop `photo` opcional com fallback para monograma + especificação no Design System |
| Sem planilha de acompanhamento comercial | `docs/contatos-comerciais.csv` + orientação no checklist do proprietário |
| Botão flutuante podia invadir a área segura do iOS | `env(safe-area-inset-bottom/right)` |
| Documentação sem roteiro simples para o proprietário | `docs/CHECKLIST_PROPRIETARIO.md` e `docs/FORMULARIO_PROFISSIONAIS.md` |

**Rodada de estabilização (correções residuais):**

| Problema | Correção |
|---|---|
| `/.well-known/` só estava protegido na regra da barra final — HTTPS/host ainda podiam redirecionar o caminho de validação de certificados | primeira regra `Preserva validacao SSL` (`stopProcessing` + ação `None` para `^\.well-known(/|$)`) antes de todas as outras |
| Teste do `web.config` só procurava texto no XML | interpretador das regras no teste: precedência, `stopProcessing`, condições e ações avaliadas contra `dist/` (17 cenários, incluindo loops e documento padrão) |
| `publicar-webdeploy.ps1` não verificava o URL Rewrite antes de publicar | os dois scripts usam a mesma sondagem (`publicacao-ftp.psm1`), abortam sem comprovar compatibilidade, guardam o `web.config` anterior em `backups/` e restauram em caso de falha |
| Origem perdida ao navegar entre páginas | parâmetro interno `?origem=<fonte>` propagado só nos links internos (fonte normalizada, query/fragmento preservados; externos e estáticos intocados) |
| Mensagem editada pelo visitante era reescrita pela origem | origem aplicada **só** na composição automática; o texto enviado é exatamente o exibido (inclusive acentos, emojis e quebras de linha) |
| E-mail não confirmado aparecia no JavaScript do assistente | dados públicos separados em `src/config/contact.ts`; dados internos em `src/config/internal.ts`; `verificar-dados-publicos.mjs` bloqueia a publicação e teste varre todo o `dist/` |
| Botão flutuante cobria links/controles em 320–390 px | esconde-se (`.float-obstrui`) enquanto houver controle sob ele; teste percorre 320/360/390 em várias posições de rolagem |
| 320 px fora da varredura automatizada | incluído em `tests/e2e/responsive.spec.ts` e nas capturas do `visual-audit.mjs` |

## 6. Limitações remanescentes

1. Sem retratos reais dos profissionais (o componente já aceita a foto; ver pendências).
2. Fotos do site são ilustrativas (licenciadas), não de condomínios atendidos.
3. `is-on-https` não auditado localmente; INP/LCP de campo indisponíveis sem tráfego.
4. Inspeção visual limitada a checagens programáticas + capturas para revisão humana.
5. Acessibilidade: axe cobre violações automatizáveis; conformidade WCAG integral exige
   também avaliação manual com leitores de tela e usuários (não executada).
6. **Redirecionamentos canônicos**: configurados e verificados em produção na publicação
   anterior; **esta versão (regra nova de `/.well-known/`) ainda não foi publicada**.
7. Sitemap/robots/JSON-LD validados localmente; validação em ferramentas do Google
   ocorre após publicar.
8. Sem dados de volume/posição de busca (ferramenta ausente); análise qualitativa.
9. **Performance no Lighthouse**: não mensurável com fidelidade neste ambiente por causa da
   injeção do antivírus (ver 4.6); SEO, Acessibilidade e Boas Práticas seguem em 100.
10. O botão flutuante evita cobrir links, botões e campos; sobreposição transitória sobre
    texto corrido é inerente a um botão fixo e não bloqueia leitura nem toque.

## 7. Informações institucionais pendentes de confirmação

| # | Informação | Situação no site |
|---|---|---|
| 1 | Logomarca oficial (arquivo) | **recebida em 20/12/2026** (`src/assets/brand/Logotipo.jpeg`, 640×640); selo no cabeçalho e rodapé, ícones e imagem de compartilhamento derivados |
| 2 | Retratos de Júlio e Rosana | monogramas tipográficos (recomendação prioritária) |
| 3 | Fotos de condomínios/atividades | fotografias ilustrativas licenciadas, com legenda |
| 4 | E-mail `juliocunharebello@gmail.com` para uso público | **não publicado**; `publicUseConfirmed: false` |
| 5 | Endereço/escritório aberto ao público | não publicado; apenas Teresópolis, RJ |
| 6 | Horário de atendimento | não publicado |
| 7 | Escopo detalhado da atuação de conselheira profissional | texto institucional + convite à conversa |
| 8 | CNPJ / razão social | não usado (nem em dados estruturados) |
| 9 | Números do Instagram (históricos) | **não publicados** |
| 10 | Atuação fora de Teresópolis | não anunciada |
| 11 | Revisão jurídica da política de privacidade | sinalizada na própria página |

## 8. Pendências necessárias à publicação

1. ~~Publicar o `dist/` desta rodada de estabilização~~ — **publicado e verificado em
   20/12/2026** (58 arquivos por FTPS; backup do `web.config` anterior em `backups/`).
   Em produção: 9 páginas 200, 404 preservado, `favicon-96.png` 200, os 301 do domínio
   canônico ativos, `/.well-known/acme-challenge/…` respondendo **404 direto** (sem
   redirecionamento) em https, http e www, e a jornada `/?utm_source=instagram` →
   `/sindico-profissional/?origem=instagram` levando “pelo Instagram” a todos os links de
   WhatsApp, com canonical intacta. Nenhum dado interno no JS do assistente (45 KB).
2. Fornecer **retratos profissionais** de Júlio e Rosana e confirmar os dados dos
   profissionais e o escopo dos serviços (`docs/FORMULARIO_PROFISSIONAIS.md`).
3. Confirmar telefone, uso público do e-mail, endereço/escritório e horários.
4. Revisar a política de privacidade (responsável da empresa).
5. Validar dados estruturados e sitemap em ferramentas do Google (Rich Results Test /
   Search Console).
6. Configurar Google Search Console e enviar o sitemap.
7. Atualizar Perfil da Empresa no Google, Instagram, WhatsApp Business, LinkedIn e
   diretórios (links com UTM em `docs/MENSURACAO.md`).
8. Rodar Lighthouse em produção (com `is-on-https` real) e, em máquina sem injeção de
   antivírus, repetir a medição de Performance.
9. Decidir sobre a ativação do Google Analytics 4 (hoje desligado) e aplicar a
   configuração segura descrita em `docs/MENSURACAO.md`.

Checklist operacional: `docs/CHECKLIST_PRE_PUBLICACAO.md` (técnico) e
`docs/CHECKLIST_PROPRIETARIO.md` (proprietário).

## 9. Conclusão

- **Conclusão técnica:** atingida. Build reproduzível, 10 páginas, Design System aplicado,
  **306 testes verdes**, axe sem violações, auditoria visual sem achados (55 capturas,
  inclui 320 px), nenhum dado interno no pacote, documentação coerente com a
  implementação.
- **Lighthouse:** SEO 100, Acessibilidade 100 e Boas Práticas 100 nas 9 páginas; LCP
  1,38–1,54 s; CLS ≤ 0,003. **Performance não mensurável com fidelidade neste ambiente**
  (artefato do antivírus, seção 4.6); a execução anterior, no mesmo projeto, deu 100.
- **Homologação comercial:** pendente de confirmação dos dados institucionais e de
  retratos profissionais (seção 7).
- **Publicação desta rodada de estabilização:** **realizada e verificada em 20/12/2026**
  em `https://integracondominial.com.br/` (58 arquivos por FTPS; sondagem do URL Rewrite
  aprovada; backup do `web.config` anterior guardado).
