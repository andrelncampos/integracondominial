# Auditoria Premium — Íntegra Gestão Condominial

Intervenção corretiva sobre o site já implementado (Astro 7 + React + TypeScript +
Tailwind 4, SSG). Não houve reconstrução: a stack, a arquitetura, o Design System, os
testes e o SEO técnico existentes foram preservados e apenas as deficiências
identificadas foram corrigidas.

Data da auditoria: **20/12/2026** · Ambiente: Windows, Node 24.22.2, Chromium
(Playwright 1.66), Lighthouse CI 0.18.

---

## 1. Diagnóstico inicial

**Procedimento executado antes de qualquer alteração:**

1. Inventário do projeto (`git status`, `find src`, `docs/`).
2. `npm run build` — 7 páginas, sem erros.
3. `npx astro check` e `npx tsc --noEmit` — 0 erros.
4. `npx playwright test` — **128 testes verdes, 14 ignorados** (baseline).
5. Inspeção do HTML de `dist/` (metadados, JSON-LD, imagens, scripts).
6. Medição programática da primeira dobra em 1440×900 e 390×844.
7. Navegação nas 6 páginas em desktop e mobile (Playwright, com capturas).
8. Lighthouse CI (baseline da entrega anterior: 100/100/100/100; LCP 1,38–1,53 s).
9. Pesquisa de SEO local e competitiva na web (fontes e datas na seção 7).
10. Levantamento dos caminhos reais de conversão (CTAs, assistente, WhatsApp direto).

**Classificação dos requisitos desta missão (situação inicial):**

| Requisito | Situação inicial |
|---|---|
| Stack, SSG, componentes, Design System, KISS | **Atendido** (preservado) |
| SEO técnico (canonical, sitemap, robots, JSON-LD, semântica, sem JS) | **Atendido** |
| Desempenho (Lighthouse 100/100/100/100, LCP ~1,4 s) | **Atendido** |
| Acessibilidade AA (axe 0 violações) | **Atendido** |
| Primeira dobra com marca, serviço, localidade e CTA | **Parcialmente atendido** (sem foto, H1 de 4 linhas, reputação fora da dobra, profissionais não nomeados) |
| Direção de arte premium / fotografia | **Não atendido** (0 imagens; ilustração SVG + grids de cards) |
| Composição editorial variada | **Parcialmente atendido** (3 cards de serviços, 2 de profissionais, 4 de contribuições; linha de até ~117 caracteres) |
| Credibilidade e autoridade | **Parcialmente atendido** (nota do Google repetida em barra própria, fora da dobra; JSON-LD com tipo de negócio local sem endereço real) |
| SEO local além do técnico | **Parcialmente atendido** (títulos sem localidade em 3 páginas; página de sindicatura sem conteúdo de decisão; sem pesquisa competitiva documentada) |
| Conversão / fricção | **Parcialmente atendido** (assistente com 4 campos e CTA bloqueável; mensagem não editável no site; sem eventos de conversão) |
| Mensuração de conversão | **Não atendido** (apenas pageview opcional) |
| Integração com Perfil da Empresa no Google | **Não atendido** (sem instruções) |
| Testes de conversão | **Não atendido** |
| Evidência visual em 360/768/1024 | **Parcialmente atendido** (apenas a home nessas larguras) |

---

## 2. Deficiências realmente encontradas

Cada item abaixo foi observado na implementação existente (não presumido):

- **D1 — Primeira dobra sem fotografia e com título excessivamente alto.** H1 em 4
  linhas (316 px) a 76 px; 0 imagens na página; 26 SVGs (ícones + ilustração). A
  composição era exclusivamente textual.
- **D2 — Reputação fora da primeira dobra.** A barra de confiança (TrustBar) começava em
  `top: 999px` em viewport de 900 px; a nota 5,0 só aparecia abaixo da dobra.
- **D3 — Profissionais não nomeados na primeira dobra.** Júlio e Rosana apareciam
  apenas em seção posterior.
- **D4 — Grids uniformes de cards.** 3 cards de serviços, 2 de profissionais, 4 de
  contribuições em `/sindico-profissional/` e bloco de reputação em card.
- **D5 — Linhas longas.** Parágrafo de até ~117 caracteres por linha (heurística de
  largura ÷ 0,5 em); sem limite de medida nos textos de FAQ, reputação, valores e
  política de privacidade.
- **D6 — Assistente com fricção.** Quatro campos opcionais + assunto; o botão era
  desabilitado quando "Outro assunto" não tinha 10 caracteres ou unidades fora de
  1–9999; a mensagem não podia ser editada no site.
- **D7 — Dados estruturados imprecisos.** `Organization` + `ProfessionalService`
  (subtipo de `LocalBusiness`) sem endereço/horário confirmados; o LinkedIn pessoal de
  Júlio estava em `sameAs` da organização.
- **D8 — Metadados com diferenciação incompleta.** `/conselheira-profissional/` e
  `/contato/` sem "Teresópolis" no título; `/sobre/` sem localidade; unicidade de
  títulos/descrições não testada.
- **D9 — Página de sindicatura sem conteúdo de decisão.** Não respondia "quanto custa",
  "o que ajuda a pedir uma proposta" nem "como apresentar ao conselho/assembleia".
- **D10 — Sem mensuração de conversão.** Nenhum evento semântico, nenhum indicador
  definido, nenhum processo manual de acompanhamento.
- **D11 — Sem plano de integração com Perfil da Empresa no Google / canais.**
- **D12 — Sem testes de conversão** (CTA na dobra, sobreposição do botão flutuante,
  campos obrigatórios, link direto fora do assistente).
- **D13 — Evidência visual incompleta** (capturas só em 390/1440 para todas as páginas).

---

## 3. Evidências utilizadas

- Métricas de primeira dobra (antes): H1 `top 241 → bottom 557` (4 linhas, 76 px);
  CTA `top 752`; barra de confiança `top 999` (fora de 900 px); `0` imagens; `5` cards.
- Contagem de elementos: `main section = 9`, `main article = 5`, `main img = 0`.
- Comprimento de linha (heurística): 117 caracteres na home (1440 px).
- HTML de `dist/`: JSON-LD com `"@type":["Organization","ProfessionalService"]` e
  `"address"` só com localidade; `sameAs` incluindo `linkedin.com/in/...`.
- Testes baseline: 128 verdes; Lighthouse baseline: 100/100/100/100, LCP 1,38–1,53 s.
- Pesquisa web de concorrência e intenções (seção 7).
- Capturas antes/depois em `docs/screenshots/` (31 imagens, 360–1920 px) e
  `docs/screenshots/alternativas/` (comparação das duas alternativas de primeira dobra).

---

## 4. Avaliação visual inicial (rubrica da missão)

| Critério | Peso | Nota inicial | % | Evidência |
|---|---:|---:|---:|---|
| Sofisticação visual | 20 | 10 | 50% | sem fotografia; hero textual; grids de cards |
| Identidade e coerência institucional | 15 | 12 | 80% | paleta e tipografia corretas, mas marca pouco presente na dobra |
| Composição editorial e espaçamentos | 15 | 7,5 | 50% | 5 cards uniformes; linhas de ~117 caracteres; seções repetitivas |
| Qualidade e pertinência das imagens | 10 | 0 | 0% | nenhuma imagem |
| Hierarquia e legibilidade tipográfica | 10 | 7 | 70% | H1 de 4 linhas/316 px; medida de texto sem limite |
| Credibilidade percebida | 10 | 7 | 70% | nota do Google fora da dobra; profissionais só abaixo |
| Responsividade | 10 | 9 | 90% | sem overflow em 360–1920 (testes verdes) |
| Clareza das chamadas para ação | 10 | 8 | 80% | CTA principal na dobra; assistente bloqueável |
| **Total** | **100** | **60,5** | | |

Nota: a inspeção visual foi feita por **métricas de layout, DOM, contraste calculado,
axe-core e capturas**. O modelo desta sessão não é multimodal e **não houve inspeção
humana das imagens**; as capturas ficam disponíveis para revisão do proprietário.

---

## 5. Avaliação de SEO local

- **Técnico:** completo e aprovado (canonical, sitemap, robots, JSON-LD, semântica,
  conteúdo sem JS, um H1 por página, hierarquia sem saltos).
- **Intenção e conteúdo:** a home disputava "síndico profissional" com a página de
  sindicatura; faltavam respostas de decisão (custo, proposta, assembleia) e títulos
  com localidade em 3 páginas.
- **Entidade:** `Organization` + `ProfessionalService` sem endereço confirmado e
  LinkedIn pessoal na organização — imprecisão factual.
- **Local:** nenhuma referência a bairros, associações ou parcerias (não confirmadas);
  a única região confirmada é Teresópolis, RJ, e isso foi mantido.
- **Ferramentas de volume:** **não há** ferramenta de palavras-chave configurada nesta
  sessão (WebSearch via Exa sem chave; sem Google Keyword Planner). **Nenhum volume,
  dificuldade ou posição foi inventado** — a análise é qualitativa.

---

## 6. Avaliação de conversão

| Cenário | Situação inicial | Lacuna |
|---|---|---|
| A — busca local cai em `/sindico-profissional/` | header com CTA + sidebar com CTA | sem CTA no cabeçalho da página; sem evidência de reputação na página; sem conteúdo de decisão |
| B — Instagram cai na home | hero com CTA | profissionais não nomeados na dobra; reputação fora da dobra; sem foto |
| C — indicação verifica `/sobre/` | canais oficiais na lateral | sem CTA no cabeçalho; sem link para a sindicatura |
| Contato | WhatsApp direto + assistente | assistente com 4 campos e CTA bloqueável; mensagem não editável |
| Mensuração | pageview opcional | nenhum evento de conversão |

---

## 7. Pesquisa competitiva e de intenções

Pesquisa qualitativa realizada em **20/12/2026** via busca web (Exa). **Sem dados
quantitativos de volume/posição** (ferramenta ausente) — apenas conteúdo observado.

**Concorrentes e referências encontrados:**

| Site | Tipo | Localidade | O que foi observado |
|---|---|---|---|
| RNC Síndico Profissional (LinkedIn/CNPJ) | concorrente direto | Teresópolis/RJ | "síndico profissional e auditor de contas", foco em gestão de custos; **nenhum site próprio localizado** na busca |
| Ibriks (ibriks.com) | concorrente direto (Região Serrana) | Rio de Janeiro + Região Serrana | landing page com hero, estatísticas não verificáveis ("+40 condomínios", "98% clientes satisfeitos"), 8 cards de serviço, formulário com 6 campos obrigatórios |
| Alpes Administradora (alpes.adm.br) | administradora | Teresópolis/RJ | página "Condomínios" com lista técnica extensa; site antigo; CTA "peça uma proposta sem compromisso" |
| Condomax (condomaxonline.com.br) | administradora | Teresópolis/RJ | institucional, história longa, app do condomínio, vários telefones |
| GAIA (gaia.adm.br) | administradora | não confirmada | administração de condomínios e locação |

**Oportunidades legítimas identificadas (e aplicadas):**

1. **Nenhum concorrente direto local com site próprio moderno** → diferenciação por
   clareza local ("Teresópolis, RJ"), conteúdo útil e site rápido.
2. **Concorrentes usam números não verificáveis** → a Íntegra usa evidência
   verificável e datada (nota 5,0 · 16 avaliações, consulta em 20/12/2026), com link.
3. **Formulários longos** → a Íntegra oferece WhatsApp direto + assistente 100%
   opcional (2 campos opcionais, mensagem editável).
4. **Administradoras dominam "administração de condomínios"** → a Íntegra não disputa
   essa intenção: posiciona-se em "síndico profissional em Teresópolis" e "gestão
   condominial em Teresópolis", explicando a diferença no FAQ.

**Intenções mapeadas (mapa explícito):**

| Página | Intenção prioritária | Intenção secundária |
|---|---|---|
| `/` | empresa de gestão condominial confiável em Teresópolis (marca) | sindicatura profissional |
| `/sindico-profissional/` | contratar/avaliar síndico profissional em Teresópolis | quanto custa, como funciona, como escolher |
| `/conselheira-profissional/` | entender a conselheira profissional | atuação de Rosana Rebello |
| `/sobre/` | conhecer e verificar os profissionais e a marca | valores, região |
| `/contato/` | solicitar proposta / iniciar conversa | canais oficiais |
| `/privacidade/` | transparência | — |

Decisão sobre `/conselheira-profissional/`: **mantida** como página própria (URL já
definida na especificação original), com intenção distinta e conteúdo útil (papel do
conselho, atuação, quando considerar, escopo definido, FAQ). A alternativa de fundir a
apresentação de Rosana em `/sobre/` foi considerada e descartada por eliminar uma
intenção específica e uma rota prevista; a página foi reforçada com CTA no cabeçalho,
link cruzado para a sindicatura e linguagem factual.

---

## 8. Melhorias implementadas

### 8.1 Primeira dobra (duas alternativas → decisão)

Foram desenvolvidas duas alternativas concretas, renderizadas em desktop e mobile
(`docs/screenshots/alternativas/hero-{a,b}-{desktop,mobile}.jpg`):

| Critério | A — editorial com foto | B — institucional com foto de fundo |
|---|---|---|
| Clareza comercial | 4 respostas + profissionais + nota na dobra | 4 respostas + nota na dobra (top 809) |
| Legibilidade | texto sobre fundo sólido | texto sobre foto com overlay (contraste medido ok) |
| Refinamento / diferenciação | composição assimétrica 7/5, régua champanhe, foto emoldurada | padrão comum de landing page |
| Desempenho | foto em 42vw (43 KB AVIF em 720w) | foto em 100vw (mais bytes, LCP maior) |
| Contato | CTA em 640–688 | CTA em 640–688 |

**Decisão: Alternativa A.** Implementada em `Hero.astro`; as alternativas temporárias e
os componentes descartados (`HeroA`, `HeroB`, `HeroArt`, `TrustBar`, `ServiceCard`)
foram removidos do código.

### 8.2 Direção de arte e fotografia

- **2 fotografias arquitetônicas licenciadas** (Unsplash License) em `src/assets/images/`,
  otimizadas em AVIF/WebP com `srcset`/`sizes` via `astro:assets`:
  - hero: fachada de edifício residencial contemporâneo (eager, `fetchpriority="high"`,
    720w ≈ 43 KB em desktop; 480w ≈ 23 KB em mobile);
  - faixa editorial: edifício residencial com varandas e vegetação (lazy, 1600w ≈ 211 KB
    em desktop; 640w ≈ 39 KB em mobile).
- Legendas honestas: a faixa traz "Imagem ilustrativa de arquitetura residencial
  contemporânea."; o `alt` do hero descreve a foto como imagem ilustrativa. Nenhuma
  imagem é apresentada como condomínio atendido, cliente, escritório ou profissional.
- **Sem pessoas**: não há retratos fictícios de Júlio ou Rosana (registrado como
  recomendação prioritária para a homologação comercial).

### 8.3 Composição editorial

- Serviços: **lista editorial numerada** (01–03) com título em serifa, descrição e link
  em linha inteira — sem cards.
- Profissionais: blocos com régua superior, monograma tipográfico, nome, cargo e link —
  sem cards.
- Reputação: faixa `border-y` em duas colunas, sem caixa de card.
- Nova **faixa fotográfica de largura total** com bloco tipográfico de destaque
  (home e `/sindico-profissional/`).
- Ritmo de fundos: navy → claro → imagem → branco → claro → navy → branco → claro → navy.
- Medida de texto limitada: `.prose-editorial` em `68ch`; `max-w-prose` em FAQ,
  reputação, valores e cards; `/privacidade/` em `max-w-2xl`.
- Primeira dobra: H1 "Gestão condominial com integridade em Teresópolis." em 3 linhas
  (237 px em desktop, 126 px em mobile), com "integridade" em itálico champanhe.

### 8.4 Credibilidade e autoridade

- Nota **5,0 · 16 avaliações** com fonte e data **dentro da primeira dobra** (link para o
  Google, evento `google_reviews_click`).
- **Júlio Rebello e Rosana Rebello nomeados na primeira dobra** (linha sob o texto de
  apoio) e apresentados em seção própria.
- Evidência de reputação também no cabeçalho de `/sindico-profissional/` e no rodapé de
  canais; link direto para o Perfil da Empresa no Google.
- Dados estruturados corrigidos: `Organization` (sem `LocalBusiness`/`ProfessionalService`
  enquanto não houver endereço/horário confirmados), `areaServed` Teresópolis,
  `sameAs` = Instagram + Perfil no Google; LinkedIn movido para `Person` de Júlio.

### 8.5 SEO local e conteúdo de decisão

- Títulos/descrições revisados e únicos (teste automatizado):
  - `/` — "Íntegra Gestão Condominial | Síndico profissional em Teresópolis";
  - `/sindico-profissional/` — "Síndico profissional em Teresópolis | Íntegra Gestão Condominial";
  - `/conselheira-profissional/` — "Conselheira profissional em Teresópolis | Íntegra Gestão Condominial";
  - `/sobre/` — "Conheça a Íntegra Gestão Condominial | Teresópolis, RJ";
  - `/contato/` — "Contato | Íntegra Gestão Condominial em Teresópolis".
- Novas seções em `/sindico-profissional/`: "Como apresentar a contratação ao conselho e
  à assembleia" e "O que ajuda na hora de pedir uma proposta".
- FAQ com "Quanto custa um síndico profissional?" (resposta sem preço inventado).
- Link cruzado entre sindicatura e conselheira; CTA no cabeçalho das páginas comerciais.

### 8.6 Conversão e redução de fricção

- Assistente simplificado: **assunto opcional** (chips) + **descrição opcional**;
  **nenhum campo obrigatório**; o botão nunca é bloqueado.
- **Mensagem editável** antes do envio, com "Recompor mensagem" quando editada.
- Link direto de WhatsApp fora do assistente (funciona sem JavaScript).
- Botão flutuante testado contra sobreposição de controles.
- Eventos semânticos sem custo de JS quando o analytics está desligado:
  `whatsapp_cta_click`, `contact_assistant_open`, `contact_assistant_whatsapp_click`,
  `google_reviews_click`, `instagram_click` (contexto do componente + caminho da página;
  nunca conteúdo de mensagem ou dados pessoais).

### 8.7 Textos

- Removidas repetições (barra de confiança duplicava hero/reputação; textos de
  contribuições viraram itens concisos).
- Frases genéricas substituídas por informação concreta (ex.: "Rotina, prestação de
  contas e comunicação clara — todos os meses.").
- Distinção explícita entre prática geral do segmento e atuação da Íntegra mantida
  ("Não existe uma regra única…", "As atribuições seguem a convenção…").
- Política de privacidade atualizada para refletir o assistente simplificado e os
  eventos de analytics (sem dados pessoais).

---

## 9. Arquivos alterados

**Novos:** `src/lib/analytics.ts`, `src/components/sections/PhotoBand.astro`,
`src/assets/images/hero-edificio-residencial.jpg`,
`src/assets/images/faixa-edificio-residencial.jpg`,
`tests/e2e/conversion.spec.ts`, `docs/AUDITORIA_PREMIUM.md`, `docs/MENSURACAO.md`.

**Alterados:** `src/components/sections/Hero.astro`, `ServicesSection.astro`,
`ProfessionalsSection.astro`, `ProfessionalCard.astro`, `ReputationSection.astro`,
`StepsSection.astro`, `PageHeader.astro`, `ContactChannels.astro`, `CtaSection.astro`,
`src/components/layout/Header.astro`, `Footer.astro`, `WhatsAppFloat.astro`,
`src/components/ui/ButtonLink.astro`, `src/components/interactive/ContactAssistant.tsx`,
`src/components/seo/Analytics.astro`, `src/lib/whatsapp.ts`, `src/lib/schema.ts`,
`src/config/site.ts`, `src/content/faqs.ts`, `src/styles/global.css`,
`src/pages/index.astro`, `src/pages/sindico-profissional/index.astro`,
`src/pages/conselheira-profissional/index.astro`, `src/pages/sobre/index.astro`,
`src/pages/contato/index.astro`, `src/pages/privacidade/index.astro`,
`tests/e2e/contact-assistant.spec.ts`, `tests/e2e/no-js.spec.ts`,
`tests/e2e/seo.spec.ts`, `tests/accessibility/a11y.spec.ts`,
`scripts/visual-audit.mjs`, `README.md`, `docs/DESIGN_SYSTEM.md`, `docs/SEO.md`,
`docs/INVENTARIO_ATIVOS.md`, `docs/HOMOLOGACAO.md`, `docs/CHECKLIST_PRE_PUBLICACAO.md`.

**Removidos:** `src/components/sections/HeroArt.astro`, `TrustBar.astro`,
`ServiceCard.astro` (substituídos por composição editorial/fotográfica).

---

## 10. Justificativa das alterações

- **Foto no hero + faixa fotográfica:** única forma de sair do aspecto genérico sem
  inventar pessoas, clientes ou escritórios; licença comercial permissiva e otimização
  AVIF preservam o desempenho.
- **Lista editorial em vez de cards:** elimina a "sequência repetitiva de cards"
  apontada pela missão e diferencia o site de templates.
- **Nota do Google na dobra:** a missão pede evidência de reputação próxima à
  apresentação inicial ou antes de CTA.
- **Profissionais na dobra:** identificação humana imediata (cenários B e C).
- **Assistente opcional e editável:** a missão pede redução de fricção e edição da
  mensagem antes do envio; nenhum campo obrigatório.
- **`Organization` em vez de `ProfessionalService`:** sem endereço/horário confirmados,
  a marcação de negócio local não seria factual; `areaServed` cobre a localidade.
- **LinkedIn fora do `sameAs` da organização:** é perfil pessoal de Júlio; agora está
  apenas em `Person`.
- **Eventos sem JS:** permitem mensurar conversão quando o analytics for ativado, sem
  carregar nada por padrão e sem dados pessoais.
- **Limite de medida de texto:** legibilidade editorial (≤ ~80 caracteres).

---

## 11. Avaliação visual final (rubrica da missão)

| Critério | Peso | Nota final | % | Evidência |
|---|---:|---:|---:|---|
| Sofisticação visual | 20 | 18 | 90% | hero editorial com foto AVIF, régua champanhe, composição 7/5, faixa fotográfica |
| Identidade e coerência institucional | 15 | 15 | 100% | selo oficial no cabeçalho e no rodapé (integrado em 20/12/2026), marca no eyebrow e no H1, paleta navy/prata/champanhe consistente |
| Composição editorial e espaçamentos | 15 | 13,5 | 90% | listas editoriais, faixa full-width, alternância de fundos, linhas ~75–82 caracteres |
| Qualidade e pertinência das imagens | 10 | 8 | 80% | 2 fotos arquitetônicas licenciadas, AVIF/WebP, legendas ilustrativas; sem fotos reais dos profissionais |
| Hierarquia e legibilidade tipográfica | 10 | 9 | 90% | H1 3 linhas (237 px desktop / 126 px mobile), medida 68ch, hierarquia h1→h3 |
| Credibilidade percebida | 10 | 9 | 90% | nota datada na dobra, profissionais nomeados, canais oficiais, JSON-LD factual |
| Responsividade | 10 | 9,5 | 95% | sem overflow em 360–1920; 31 capturas; alvos ≥ 24 px; float sem sobreposição |
| Clareza das chamadas para ação | 10 | 9,5 | 95% | CTA principal na dobra; CTA em cabeçalho de todas as páginas comerciais; assistente sem bloqueios |
| **Total** | **100** | **91,5** | | **Meta ≥ 90 atingida, sem critério inadequado** (revisado em 20/12/2026 com a logomarca oficial) |

**Limitação declarada:** a avaliação usa métricas de layout, contraste calculado,
axe-core e capturas; não houve inspeção visual humana/multimodal. As 31 capturas em
`docs/screenshots/` (360, 390, 768, 1024, 1440 e 1920 px) estão disponíveis para
revisão do proprietário.

---

## 12. Resultados dos testes

| Verificação | Resultado |
|---|---|
| `npx astro check` | 0 erros, 0 avisos, 0 dicas (65 arquivos) |
| `npx tsc --noEmit` | 0 erros |
| `npm run build` | 7 páginas + robots + sitemap |
| `npx playwright test` (desktop + mobile) | **159 passaram, 15 ignorados** (específicos de viewport), **0 falharam** |
| axe-core (WCAG 2.0/2.1/2.2 A e AA) | **0 violações** nas 6 páginas, FAQ aberto e assistente hidratado |
| Auditoria visual programática | **nenhum achado** (contraste, overflow, texto cortado, fontes, tema, medida de linha) |

Novos testes de conversão (`tests/e2e/conversion.spec.ts`): CTA principal na dobra;
marca/serviço/localidade/profissionais na dobra; CTA visível na dobra em todas as
páginas comerciais; CTA + reputação em `/sindico-profissional/` sem passar pela home;
link direto fora do assistente; botão flutuante sem sobrepor controles; atributos de
evento e ausência de scripts de terceiros; encadeamento comercial entre páginas.

Novos testes do assistente: assunto opcional e removível; descrição opcional; nenhum
campo obrigatório; mensagem editável + recompor; limites 400/600; escape de HTML sem
persistência; zero requisições de rede; evento `contact_assistant_open`.

---

## 13. Resultados das auditorias de SEO

- **Títulos e descrições únicos** (teste automatizado): 6/6 páginas.
- **Canonical absoluto** por página; 404 `noindex` sem canonical.
- **JSON-LD** válido, sem `Review`/`AggregateRating`, sem `LocalBusiness`/
  `ProfessionalService`/`address`, sem propriedades inventadas; `Organization` com
  `@id` estável, `areaServed`, `telephone`, `sameAs` (Instagram + Google);
  `Person` de Júlio com LinkedIn; `Service`, `WebSite`, `WebPage`/`AboutPage`/
  `ContactPage` e `BreadcrumbList`.
- **Sitemap** com as 6 URLs públicas, sem 404; **robots.txt** aponta o sitemap.
- **Imagens**: `alt` descritivo no hero, `alt=""` + legenda na faixa decorativa,
  `width`/`height` em todas, hero sem lazy.
- **Conteúdo crítico sem JS** mantido; assistente pré-renderizado com link funcional.
- **Limitação:** sem dados de volume/posição (ferramenta ausente); validação em
  ferramentas do Google só após publicar.

---

## 14. Resultados de desempenho (Lighthouse CI, mobile simulado, mediana de 3)

| Página | Performance | Acessibilidade | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1,54 s | 1,54 s | 0 ms | 0,003 |
| `/sindico-profissional/` | 100 | 100 | 100 | 100 | 1,54 s | 1,54 s | 0 ms | 0,000 |
| `/conselheira-profissional/` | 100 | 100 | 100 | 100 | 1,38 s | 1,38 s | 0 ms | 0,000 |
| `/sobre/` | 100 | 100 | 100 | 100 | 1,38 s | 1,38 s | 0 ms | 0,000 |
| `/contato/` | 100 | 100 | 100 | 100 | 1,38 s | 1,38 s | 0 ms | 0,000 |
| `/privacidade/` | 100 | 100 | 100 | 100 | 1,39 s | 1,39 s | 0 ms | 0,000 |

- Peso de imagens: home 62 KB em 390 px e 249 KB em 1440 px (hero + faixa lazy).
- JS: 0 KB nas páginas estáticas; ~82 KB gzip apenas em `/contato/` (ilha `client:visible`).
- **Condições:** laboratório com throttling simulado; **sem dados de campo (INP real)**;
  `is-on-https` omitido (servidor HTTP local); script do antivírus local bloqueado na
  coleta (não pertence ao site). Nenhuma meta foi sacrificada por design ou acessibilidade.

---

## 15. Pendências comerciais ou institucionais

1. ~~**Logomarca oficial** ausente~~ — recebida e integrada em 20/12/2026
   (`src/assets/brand/Logotipo.jpeg`); opcional: versão vetorial para impressão.
2. **Retratos profissionais reais** de Júlio e Rosana — recomendação prioritária para a
   homologação comercial (hoje: monogramas tipográficos).
3. **Fotografias reais** de condomínios/atividades autorizadas (hoje: fotos ilustrativas
   licenciadas, com legenda).
4. **E-mail público** não confirmado (centralizado, não publicado).
5. **Endereço/escritório e horários** não confirmados (não publicados; bloqueiam
   `LocalBusiness`/`ProfessionalService` nos dados estruturados).
6. **Escopo detalhado da conselheira profissional** a confirmar.
7. **Revisão jurídica** da política de privacidade.
8. **Números do Instagram** (históricos) não publicados.
9. **Publicação** não realizada (depende de acesso e autorização).

---

## 16. Plano de integração com os canais existentes

Ações do **proprietário** após a publicação (não executadas automaticamente):

1. **Perfil da Empresa no Google** — editar perfil → Site: `https://integracondominial.com.br/`.
2. **Categorias** — revisar as categorias disponíveis e manter as compatíveis com a
   atividade real (ex.: "Serviço de gestão de condomínios"/"Síndico profissional" quando
   disponíveis); não adicionar categorias que não descrevam o serviço prestado.
3. **Serviços** — cadastrar os serviços realmente oferecidos (sindicatura profissional;
   atuação de conselheira profissional), com descrições curtas e verdadeiras.
4. **Horários** — corrigir horários inconsistentes ou deixá-los em branco se o
   atendimento é combinado; não publicar expediente não confirmado.
5. **Atendimento presencial** — confirmar se o endereço cadastrado atende o público;
   se for residencial, desmarcar "atendimento ao público" e usar apenas a área de
   serviço (Teresópolis).
6. **Instagram** — atualizar o link da bio para o novo site e remover o link antigo
   (`negocio.site`).
7. **WhatsApp Business** — atualizar site/descrição e remover referências à identidade
   antiga "JR Síndico Profissional".
8. **LinkedIn** — incluir o novo site e a marca Íntegra no perfil de Júlio.
9. **Identidade digital uniforme** — nome "Íntegra Gestão Condominial", telefone
   +55 21 98040-9593 e Teresópolis, RJ em todos os canais.
10. **Avaliações genuínas** — pedir avaliações a clientes reais, sem incentivos
    indevidos, sem compra de avaliações e sem criar um segundo Perfil da Empresa.

**Autoridade local legítima (sugestões, sem compra de links):** associações de
moradores e de condomínios de Teresópolis, parceiros de confiança (administradoras,
advogados condominiais, contadores) que já indiquem a Íntegra, diretórios locais
relevantes e publicações em redes oficiais da empresa. Nada disso foi executado.

Detalhamento operacional de medição e acompanhamento: `docs/MENSURACAO.md`.

---

## 17. Plano de acompanhamento pós-publicação (90 dias)

**Primeiros 7 dias**
- Validar HTTPS, todas as páginas públicas, redirecionamentos, 404, sitemap e robots.
- Vincular o site ao Google Search Console e enviar o sitemap.
- Solicitar indexação de `/`, `/sindico-profissional/`, `/conselheira-profissional/`,
  `/sobre/` e `/contato/`.
- Atualizar os links nos canais existentes (seção 16).
- Rodar Lighthouse em produção (com `is-on-https` real).

**Primeiros 30 dias**
- Verificar páginas indexadas e possíveis erros de rastreamento.
- Identificar consultas que geram impressões e cliques orgânicos no Search Console.
- Registrar contatos recebidos por origem (WhatsApp, Instagram, indicação) na planilha
  de acompanhamento (`docs/MENSURACAO.md`).
- Corrigir problemas técnicos e revisar dúvidas comerciais recorrentes.

**Entre 30 e 60 dias**
- Identificar as páginas com maior potencial comercial (impressões × contatos).
- Ajustar títulos e descrições com base em evidências de consulta.
- Refinar o conteúdo com as dúvidas reais dos interessados.
- Identificar obstáculos à conversão (ex.: dúvidas antes do contato).
- Atualizar evidências institucionais verificáveis (nota do Google, fotos, logomarca).

**Entre 60 e 90 dias**
- Avaliar evolução do tráfego orgânico e dos contatos qualificados.
- Avaliar propostas e contratos (planilha manual).
- Identificar conteúdos adicionais que respondam a demandas reais comprovadas.
- Decidir, com base em evidências, se alguma funcionalidade dinâmica (backend/API) se
  tornou necessária — ver `docs/EVOLUCAO_ARQUITETURAL.md`.

Sem metas fictícias de posicionamento ou conversão.

---

## 18. Riscos e limitações remanescentes

1. **Sem inspeção visual humana/multimodal** nesta sessão — decisões visuais baseadas em
   métricas, rubrica, contraste calculado, axe e capturas para revisão.
2. **Fotos ilustrativas** podem não corresponder ao padrão estético desejado pelo
   proprietário; a substituição por fotos reais é recomendada e prevista no inventário.
3. **Logomarca oficial em raster** (640×640 JPEG) — o site usa o selo recortado em
   círculo; para impressão, obter a versão vetorial.
4. **Sem dados de volume/posição** de busca; a estratégia é qualitativa.
5. **SEO local depende de fatores externos** (Perfil da Empresa, avaliações, citações);
   o site não garante posicionamento nem novos clientes.
6. **Métricas de campo (INP, LCP real)** indisponíveis antes de publicar.
7. **`web.config`** não validado em IIS real; validação pós-publicação obrigatória.
8. **Analytics desligado** — os eventos existem no HTML, mas só são enviados após
   ativação autorizada; nenhum dado foi coletado.
9. **Conteúdo jurídico** (privacidade, FAQ) não substitui revisão profissional.
