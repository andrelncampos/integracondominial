# Design System — Íntegra Gestão Condominial

Base visual e de componentes do site. Tudo aqui é implementado em
`src/styles/tokens.css`, `src/styles/global.css` e `src/components/ui/`.

## 1. Direção visual

- **Institucional, editorial e sóbrio** — linguagem de arquitetura, gestão patrimonial
  e serviços profissionais premium. Nada de estética de dashboard ou template genérico.
- **Azul-marinho profundo** como cor dominante; **champanhe** como acento fino;
  **prata** como neutro estrutural; **branco suave** como respiro.
- **Tipografia editorial**: títulos em serifa (Newsreader), textos e interface em
  sans (Inter).
- **Linhas finas, respiro generoso, ornamentos discretos** (régua de champanhe,
  anéis circulares, grade de pontos) — nunca excesso decorativo.
- **Movimento discreto**: apenas transições de cor/sombra/transformação; nada que
  atrase a exibição de conteúdo.

## 2. Design tokens

### 2.1 Paleta bruta (`tokens.css`)

| Token | Hex | Uso |
|---|---|---|
| `navy-950` | `#061420` | sombras profundas |
| `navy-900` | `#081C30` | fundo de arte, estados ativos |
| `navy-800` | `#0C2842` | **primária** (fundo escuro, botão primário, marca) |
| `navy-700` | `#173B57` | hover/realce |
| `navy-600` | `#24506F` | hover de links |
| `navy-100` | `#E8EEF4` | fundo de ícones |
| `silver-400` | `#B9BDC3` | traços de ilustração |
| `silver-300` | `#D9DADD` | base prata da marca |
| `silver-200` | `#E6E7E9` | divisores |
| `silver-100` | `#F0F1F2` | realces |
| `champagne-700` | `#7D684E` | **acento textual em fundo claro** (AA) |
| `champagne-600` | `#9A8163` | ícones decorativos, foco (≥3:1) |
| `champagne-500` | `#B49A78` | **acento em fundo escuro** e botão accent |
| `champagne-200` | `#E3D6C3` | hover do botão accent |
| `champagne-100` | `#F4EEE5` | caixas de destaque |
| `graphite-700` | `#24313B` | grafite da marca |
| `graphite-500` | `#4C5B67` | texto secundário |
| `paper` | `#F7F7F5` | branco suave (fundo padrão) |
| `white` | `#FFFFFF` | superfícies |

### 2.2 Tokens semânticos (`global.css`)

Definidos em `:root` e expostos ao Tailwind via `@theme inline`, o que permite
tema local por contêiner:

| Token | Claro | Em `.on-dark` | Utilidades |
|---|---|---|---|
| `--background` | `#F7F7F5` | `#0C2842` | `bg-background` |
| `--surface` | `#FFFFFF` | `#10314F` | `bg-surface` |
| `--foreground` | `#101E29` | `#F7F7F5` | `text-foreground` |
| `--muted` | `#ECEEF0` | `#12314E` | `bg-muted` |
| `--muted-foreground` | `#4C5B67` | `#C6CED6` | `text-muted-foreground` |
| `--primary` | `#0C2842` | — | `bg-primary` |
| `--primary-foreground` | `#FFFFFF` | — | `text-primary-foreground` |
| `--secondary` | `#173B57` | — | `bg-secondary` |
| `--accent` | `#B49A78` | — | `bg-accent` |
| `--accent-foreground` | `#081C30` | — | `text-accent-foreground` |
| `--accent-text` | `#7D684E` | `#B49A78` | `text-accent-text` (eyebrows, ícones, ornamentos) |
| `--border` | `#DCDFE2` | `rgb(217 218 221 / .22)` | `border-border` |
| `--border-strong` | `#7E8892` | `rgb(217 218 221 / .55)` | `border-border-strong` (campos) |
| `--ring` | `#9A8163` | `#B49A78` | `outline-ring` |
| `--success` / `--warning` / `--error` | `#1F6B45` / `#8A5A00` / `#A3231F` | — | estados |

**Regra de contraste:** prata e champanhe nunca são usados como texto pequeno sobre
fundo claro. `--accent-text` garante AA nos dois temas (verificado em
`scripts/visual-audit.mjs`: 4,94:1 sobre background; 5,30:1 sobre surface; 5,60:1 sobre navy).

### 2.3 Tipografia

| Token | Valor | Uso |
|---|---|---|
| `--font-serif` | `'Newsreader Variable'` | títulos (h1–h4), números editoriais |
| `--font-sans` | `'Inter Variable'` | corpo, interface, botões, rótulos |
| `text-display` | `clamp(2.5rem, 1.45rem + 4.4vw, 4.75rem)` / lh 1.04 / ls −0.022em | H1 do hero |
| `text-h1` | `clamp(2.25rem, 1.5rem + 3.1vw, 3.75rem)` | H1 das páginas internas |
| `text-h2` | `clamp(1.875rem, 1.35rem + 2.1vw, 2.75rem)` | títulos de seção |
| `text-h3` | `clamp(1.35rem, 1.15rem + 0.8vw, 1.75rem)` | títulos de card |
| `text-lead` | `clamp(1.075rem, 1.02rem + 0.35vw, 1.3rem)` / lh 1.62 | parágrafo de abertura |
| `text-eyebrow` | 12px / tracking 0.2em / uppercase | rótulos superiores |
| `text-small` | 14px | textos auxiliares |

Fontes **hospedadas localmente** em `src/assets/fonts/` (WOFF2 variável, subset latin),
com `font-display: swap` e preload de Inter e Newsreader. Licenças OFL em
`docs/INVENTARIO_ATIVOS.md`.

### 2.4 Espaçamento, layout e formas

| Token | Valor |
|---|---|
| `--spacing-section` | `clamp(4.5rem, 3rem + 5.5vw, 8rem)` → `py-section` |
| `--spacing-section-sm` | `clamp(3rem, 2rem + 3.5vw, 5rem)` |
| `--spacing-gutter` | `clamp(1.25rem, 0.75rem + 2vw, 2.5rem)` |
| `--container-prose` | 44rem (704px) |
| `--container-page` | 72rem (1152px) |
| `--container-wide` | 82rem (1312px) |
| `--radius-sm/md/lg/xl` | 0.375 / 0.5 / 0.75 / 1rem |
| `--shadow-soft` / `--shadow-lift` | sombras azuladas discretas |

Classes de layout: `.container-page`, `.container-wide`, `.container-prose`.

**Breakpoints (Tailwind 4):** `sm` 640px · `md` 768px · `lg` 1024px · `xl` 1280px.
Mobile-first. O menu desktop aparece em `lg`; abaixo disso, menu `<details>` nativo.

### 2.5 Movimento

- Transições de 180–200 ms com `--ease-out-soft`.
- `@media (prefers-reduced-motion: reduce)` zera durações de animação/transição e
  desativa `scroll-behavior: smooth`.
- Nenhuma animação de entrada obrigatória: o conteúdo nunca depende de animação para
  aparecer (LCP e acessibilidade preservados).

## 3. Componentes

### 3.1 Primitivos (`src/components/ui/`)

| Componente | Arquivo | Notas |
|---|---|---|
| Button (React) | `button.tsx` | shadcn/ui + Radix `Slot` (`asChild`) |
| Variantes do botão | `button-variants.ts` | `cva`: variantes `primary`, `accent`, `outline`, `ghost`; tamanhos `sm`, `md`, `lg` |
| ButtonLink (Astro) | `ButtonLink.astro` | link estático com as mesmas variantes; abre externos com `target="_blank"` + `rel="noopener noreferrer"` + aviso para leitor de tela |
| Input / Textarea / Label | `input.tsx`, `textarea.tsx`, `label.tsx` | shadcn/ui + Radix Label; estado inválido via `aria-invalid` |
| Card | `Card.astro` | superfície com borda, raio `lg`, `interactive` para hover de sombra |
| Icon | `Icon.astro` | renderiza ícone Lucide como SVG estático (sem JS) |

### 3.2 Layout

- `Header.astro` — fixo, translúcido, navegação desktop + menu mobile `<details>` +
  CTA de WhatsApp. Marca a página atual com `aria-current="page"`.
- `Footer.astro` — tema `.on-dark`, 4 colunas (marca, navegação, serviços, contato) e
  barra legal.
- `Logo.astro` — selo oficial (`src/assets/brand/Logotipo.jpeg`, recorte circular via
  `rounded-full`, `alt=""`) ao lado da assinatura tipográfica "ÍNTEGRA / Gestão
  Condominial"; usado no cabeçalho e no rodapé.
- `WhatsAppFloat.astro` — botão flutuante apenas em telas `< md`, ancorado nas áreas
  seguras (`env(safe-area-inset-*)`). Um script inline mínimo esconde o botão
  (`.float-obstrui`: `visibility: hidden`, fora do alcance do toque e da árvore de
  acessibilidade) sempre que um link, botão, `summary` ou campo estiver sob ele; sem
  obstrução, a aparência e a posição são as mesmas. O teste percorre 320/360/390 px em
  várias posições de rolagem (`tests/e2e/conversion.spec.ts`).

### 3.3 Seções

`Hero` (composição editorial 7/5 com fotografia), `PhotoBand` (faixa fotográfica de
largura total), `ServicesSection` (lista editorial numerada), `ValuesSection`,
`ProfessionalsSection`/`ProfessionalCard` (blocos com régua superior),
`ReputationSection` (faixa `border-y`), `StepsSection`, `FaqSection`, `CtaSection`,
`PageHeader` (com slot `actions` para CTAs), `Breadcrumbs`, `ContactChannels`,
`SectionHeader`. Os guias usam `src/layouts/GuideLayout.astro` (cabeçalho + texto em
`prose-editorial` + coluna lateral com CTA e links relacionados + faixa final de contato).

### 3.3.1 Retratos dos profissionais

`ProfessionalCard` aceita a prop opcional `photo` (`ImageMetadata`). Sem foto, o
**monograma tipográfico** (iniciais em serifa sobre círculo navy) continua sendo o
fallback — nenhum placeholder visual é exibido.

| Item | Recomendação |
|---|---|
| Proporção | 1:1 (quadrado), recorte circular aplicado pelo componente |
| Tamanho do arquivo | 800×800 px ou maior (o componente gera 64 e 128 px) |
| Enquadramento | rosto no centro, ombros visíveis, olhar para a câmera, fundo neutro |
| Iluminação | luz frontal suave, sem sombra dura no rosto |
| Formato | JPEG de alta qualidade (o build gera WebP/AVIF) |
| Local do arquivo | `src/assets/images/profissionais/` (criar a pasta ao receber) |
| Texto alternativo | gerado pelo componente: “Nome, cargo” |
| Autorização | registrar em `docs/INVENTARIO_ATIVOS.md` antes de publicar |

Para ativar a foto de um profissional:

1. salve o arquivo em `src/assets/images/profissionais/` (ex.: `julio-rebello.jpg`);
2. importe a imagem na página e passe a prop:
   ```astro
   import julioPhoto from '@/assets/images/profissionais/julio-rebello.jpg';
   <ProfessionalCard professional={julio} photo={julioPhoto} />
   ```
3. rode `npm run build` — o componente recorta em círculo, gera os tamanhos e mantém a
   proporção (sem layout shift);
4. atualize `docs/INVENTARIO_ATIVOS.md`.

Regras: nunca usar imagem gerada por IA para representar os profissionais, nem foto de
terceiros como se fossem eles; sem autorização registrada, a foto não é publicada.

**Princípios de composição (auditoria premium):**

- **Primeira dobra (Hero):** painel navy com marca, H1 de 3 linhas, proposta de valor,
  profissionais nomeados, CTA principal e nota do Google datada; fotografia em coluna
  assimétrica de 5/12 com régua champanhe e gradiente de fusão. Em mobile, o texto vem
  primeiro e a foto aparece como faixa de 320 px.
- **Alternância de fundos:** navy → claro → imagem → branco → claro → navy → branco →
  claro → navy.
- **Sem grades uniformes de cards:** serviços são linhas editoriais numeradas;
  profissionais usam blocos com régua superior; reputação é faixa em duas colunas.
- **Bloco tipográfico de destaque:** `PhotoBand` usa fotografia de largura total com
  sobreposição navy e frase em serifa; legenda de imagem ilustrativa.
- **Medida de texto:** `.prose-editorial` limitado a `68ch`; `max-w-prose` em FAQ,
  reputação, valores e resumos.

### 3.4 Estados de interação

| Estado | Implementação |
|---|---|
| Default | tokens semânticos |
| Hover | troca de cor/sombra (`hover:bg-navy-700`, `hover:shadow-soft`) |
| Focus | `outline: 2px solid var(--ring)` + `outline-offset: 3px` global em `:focus-visible` |
| Active | `active:bg-navy-900` / `active:scale-95` no botão flutuante |
| Disabled | `opacity-60` + `pointer-events-none` |
| Loading | não aplicável (site estático, sem operações assíncronas) |
| Error | `aria-invalid` → borda `--error`; mensagem em `text-error`; `aria-describedby` |

### 3.5 Acessibilidade

- WCAG 2.2 AA como referência; axe-core sem violações (ver `docs/HOMOLOGACAO.md`).
- Landmarks: `header`, `nav`, `main#conteudo`, `footer`; skip link "Ir para o conteúdo principal".
- Foco visível em todos os controles; menu mobile e FAQ são `<details>` nativos (teclado e sem JS).
- Assistente de contato: `fieldset/legend` para o assunto (chips com input `sr-only` e
  foco visível no rótulo via `has-[:focus-visible]`), rótulos associados, mensagem
  editável em `textarea` com rótulo, nenhum campo obrigatório.
- Contraste validado por axe e por cálculo de tokens.

### 3.6 Responsividade

Validada em 360, 390, 768, 1024, 1440 e 1920 px sem rolagem horizontal
(`tests/e2e/responsive.spec.ts` e `scripts/visual-audit.mjs`). Capturas em
`docs/screenshots/` nas cinco larguras mínimas exigidas (360–1440) para todas as
páginas, mais 1920 na home.

## 4. Iconografia

Lucide (`lucide-react`), traço 1.6, tamanhos 16–24px, sempre decorativos
(`aria-hidden="true"`) e acompanhados de texto. Ícones de marca (Instagram, LinkedIn)
foram removidos do Lucide v1: usamos `AtSign` e `Briefcase` com rótulo textual.

## 5. Imagens

Duas **fotografias arquitetônicas ilustrativas** licenciadas (Unsplash License), em
`src/assets/images/`, processadas por `astro:assets` (`Picture` com AVIF + WebP +
fallback JPEG, `srcset`/`sizes` e dimensões explícitas):

| Uso | Arquivo | Carregamento | Tamanho típico |
|---|---|---|---|
| Hero (coluna 5/12, sangria contida) | `hero-edificio-residencial.jpg` | `eager`, `fetchpriority="high"` | 43 KB AVIF (720w, desktop) · 23 KB (480w, mobile) |
| `PhotoBand` (largura total) | `faixa-edificio-residencial.jpg` | `lazy`, `decoding="async"` | 211 KB AVIF (1600w, desktop) · 39 KB (640w, mobile) |

Regras de direção de arte:

- fotografia **ilustrativa** — nunca apresentada como condomínio atendido, cliente ou
  profissional; a faixa traz legenda visível e `alt=""`; o hero traz `alt` descritivo
  com "imagem ilustrativa";
- sem pessoas, sem marcas de terceiros em destaque, sem hotlink;
- a fotografia ocupa no máximo ~42% da largura no hero (texto sobre fundo sólido navy,
  garantindo contraste) e 100% na faixa (com overlay navy e texto claro);
- a imagem nunca é o único suporte de informação.

O `og-image.png` continua sendo um ativo original gerado por script (sem fotografia).
Detalhes de origem e licença: `docs/INVENTARIO_ATIVOS.md`.

## 6. Critérios para futuras extensões

1. Reutilize tokens e primitivos existentes antes de criar novos componentes.
2. Novos componentes devem aceitar o tema por tokens semânticos (funcionar em claro e
   `.on-dark` sem classes de cor hard-coded).
3. Qualquer novo par de cores precisa de contraste ≥ 4,5:1 (texto) ou ≥ 3:1 (UI/ícone)
   — adicione o par em `scripts/visual-audit.mjs`.
4. Interatividade nova entra como ilha React com a hidratação mais tardia possível
   (`client:visible`), mantendo o conteúdo essencial em HTML estático.
5. Não introduza bibliotecas de UI, animação ou estado global sem necessidade demonstrada.
6. Novas imagens: usar `Picture` com `widths`/`sizes`, `alt` adequado (vazio só para
   decorativas), dimensões explícitas, `lazy` fora da primeira dobra e registro no
   inventário de ativos. Nunca apresentar foto ilustrativa como cliente/condomínio real.
7. Textos longos: manter a medida em `68ch`/`max-w-prose`; a auditoria visual falha se
   alguma linha passar de ~90 caracteres (heurística).
8. Eventos de conversão: usar `analyticsAttrs(evento, contexto)` de `src/lib/analytics.ts`
   — nunca incluir dados pessoais ou conteúdo de mensagem.
9. Primeira dobra: manter marca, serviço, localidade, CTA e evidência de reputação
   visíveis em 1440×900 e 390×844 (testes em `tests/e2e/conversion.spec.ts`).
