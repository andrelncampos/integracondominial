# Checklist pré-publicação

Itens que dependem do **proprietário da empresa** ou de **acesso a contas externas**.
O site já está publicado; esta lista cobre o que falta para a próxima publicação e para
os canais externos.

Legenda: **[ ]** pendente · **Proprietário** = ação humana/de conta externa ·
**Técnico** = execução no projeto/publicação.

> Guia simplificado para o proprietário: `docs/CHECKLIST_PROPRIETARIO.md`.
> Formulário de informações profissionais: `docs/FORMULARIO_PROFISSIONAIS.md`.

## A. Marca e conteúdo (proprietário)

- [x] **Logomarca original** entregue em 20/12/2026 (`src/assets/brand/Logotipo.jpeg`,
      640×640) e aplicada no cabeçalho, rodapé, favicons e imagem de compartilhamento.
      Opcional: versão vetorial (SVG/AI/PDF) para impressão. — *Proprietário + Técnico*
- [ ] **Retratos profissionais** de Júlio e Rosana (recomendação prioritária para a
      homologação comercial) com autorização de uso de imagem; registrar em
      `docs/INVENTARIO_ATIVOS.md`. O componente já aceita a foto
      (`docs/DESIGN_SYSTEM.md`, “Retratos dos profissionais”); sem foto, o monograma
      tipográfico permanece. — *Proprietário + Técnico*
- [ ] **Dados dos profissionais** confirmados (`docs/FORMULARIO_PROFISSIONAIS.md`):
      nomes, grafia, cargo ("Síndico Profissional", "Conselheira Profissional").
      — *Proprietário*
- [ ] **Escopo dos serviços** confirmado (especialmente a atuação de conselheira
      profissional), para eventual detalhamento futuro. — *Proprietário*
- [ ] **Localidade de atendimento** confirmada: apenas Teresópolis, RJ (ou ampliar
      oficialmente com novas cidades). — *Proprietário*
- [ ] **Telefone comercial** confirmado: +55 21 98040-9593. — *Proprietário*
- [ ] **E-mail** `juliocunharebello@gmail.com`: decidir se será publicado. Se sim,
      alterar `publicUseConfirmed` em `src/config/business.ts` e exibir em `/contato/`.
      — *Proprietário + Técnico*
- [ ] **Escritório**: confirmar se existe endereço aberto ao público. Hoje o site não
      divulga endereço nem horário; a confirmação também libera
      `LocalBusiness`/`ProfessionalService` nos dados estruturados. — *Proprietário*
- [ ] **Horário de atendimento**: confirmar se deve ser publicado. — *Proprietário*
- [ ] **Avaliações do Google**: conferir nota (5,0), número (16) e data (20/12/2026) em
      `src/config/business.ts` antes de publicar. — *Proprietário + Técnico*
- [ ] **Política de privacidade** revisada pelo responsável da empresa (não passou por
      validação jurídica). — *Proprietário*
- [ ] **Fotografias reais** de condomínios/atividades (opcional, com autorização):
      substituir ou complementar as fotos ilustrativas licenciadas; registrar em
      `docs/INVENTARIO_ATIVOS.md`. — *Proprietário + Técnico*

## B. Publicação e domínio (proprietário + técnico)

- [x] Publicar o `dist/` da rodada anterior (guias + redirecionamentos canônicos + favicon
      96 px) no diretório do site na SmarterASP.NET — **publicado em 20/12/2026** (58
      arquivos por FTPS; módulo URL Rewrite sondado e aprovado). — *Técnico*
- [x] **Publicar o `dist/` da rodada de estabilização** (regra de `/.well-known/` com
      precedência, origem preservada na navegação, integridade da mensagem editada, botão
      flutuante sem cobrir controles, dados internos fora do pacote) — **publicado e
      verificado em 20/12/2026**: 58 arquivos por FTPS; sondagem do URL Rewrite aprovada;
      `web.config` anterior guardado em `backups/`. — *Técnico*
- [x] **Conferir em produção a rodada de estabilização**: `/.well-known/acme-challenge/…`
      com **404 direto** (sem redirecionamento) em https, http e www; jornada
      `/?utm_source=instagram` → `/sindico-profissional/?origem=instagram` com “pelo
      Instagram” em todos os links de WhatsApp e canonical intacta; JS do assistente sem
      dado interno. — *Técnico*
- [x] **Domínio** `integracondominial.com.br` apontando para a hospedagem (DNS conferido).
      — *Proprietário*
- [x] **HTTPS** ativo (certificado no painel) e sem conteúdo misto. — *Proprietário*
- [x] **Domínio canônico**: os 301 do `web.config` (HTTP→HTTPS, `www`→sem `www`, endereço
      temporário→domínio oficial, `/index.html`→URL canônica) — **ativos e conferidos em
      produção**, com query string preservada e sem loop. — *Técnico*
- [x] **Validar em produção**: 9 URLs com 200; URL inexistente e `/web.config` com **404**;
      `robots.txt`, `sitemap-index.xml`, `og-image.png` e `favicon-96.png` acessíveis;
      cabeçalhos de segurança e `Cache-Control` conferidos. — *Técnico*
- [ ] **Validar dados estruturados** (Rich Results Test / validador schema.org) sem erros.
      — *Técnico*
- [ ] **Lighthouse em produção** (mobile): ≥ 95 em Performance/Acessibilidade/Best
      Practices, 100 em SEO, agora com `is-on-https` real. — *Técnico*

## C. Canais externos (proprietário)

Passo a passo simplificado: `docs/CHECKLIST_PROPRIETARIO.md`.
Links com UTM: `docs/MENSURACAO.md`, seção 2.1.

- [ ] **Google Search Console**: verificar o domínio, enviar o sitemap e inspecionar as
      URLs (procedimento em `docs/SEO.md`, seção 8). — *Proprietário*
- [ ] **Perfil da Empresa no Google**: incluir o link
      `https://integracondominial.com.br/?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa`;
      revisar **categorias** compatíveis com a atividade real; cadastrar os **serviços**
      efetivamente oferecidos; corrigir **horários** inconsistentes; confirmar se há
      **atendimento presencial** no endereço cadastrado (se residencial, desmarcar e usar
      apenas a área de serviço). — *Proprietário*
- [ ] **Instagram** (`@integra_gestaocondominial`): atualizar o link da bio para
      `https://integracondominial.com.br/?utm_source=instagram&utm_medium=social&utm_campaign=bio`
      e **remover o link antigo** (`negocio.site`). — *Proprietário*
- [ ] **WhatsApp Business**: atualizar site com
      `https://integracondominial.com.br/?utm_source=whatsapp&utm_medium=social&utm_campaign=perfil`;
      remover referências à identidade antiga "JR Síndico Profissional". — *Proprietário*
- [ ] **LinkedIn** de Júlio Rebello: incluir o novo site e a marca Íntegra. — *Proprietário*
- [ ] **Identidade digital uniforme**: nome "Íntegra Gestão Condominial", telefone
      +55 21 98040-9593 e Teresópolis, RJ em todos os canais. — *Proprietário*
- [ ] **Diretórios comerciais**: corrigir telefones divergentes do número atual (a
      auditoria anterior identificou pelo menos um diretório com telefone diferente).
      — *Proprietário*
- [ ] **Avaliações genuínas**: pedir avaliações a clientes reais, sem incentivos
      indevidos; **não** criar um segundo Perfil da Empresa no Google. — *Proprietário*
- [ ] **Analytics (opcional)**: decidir sobre ativar o GA4. Se sim, definir
      `PUBLIC_ANALYTICS_ENABLED=true` e `PUBLIC_GA4_MEASUREMENT_ID` no build, **desligar a
      medição automática de cliques externos** e revisar a política de privacidade
      (`docs/MENSURACAO.md`, seção 3). — *Proprietário + Técnico*
- [ ] **Acompanhamento comercial**: importar `docs/contatos-comerciais.csv` no Google
      Sheets/Excel e registrar os contatos. — *Proprietário*

## D. Verificações técnicas já concluídas

- [x] `npm ci` reproduzível a partir do `package-lock.json`.
- [x] `npm run build` gera `dist/` com 10 páginas (incluindo `/guias/` e os dois guias),
      sitemap, robots, 404, `web.config` e imagens otimizadas (AVIF/WebP).
- [x] `astro check` e `tsc --noEmit` sem erros.
- [x] Playwright: **306 testes verdes** (desktop + mobile), incluindo SEO, conversão,
      assistente (integridade da mensagem), origem UTM (jornadas completas), privacidade,
      pacote público, sem-JS, responsividade (320–1920) e `web.config` (simulação das
      regras).
- [x] axe-core: 0 violações WCAG A/AA (9 páginas + FAQ + assistente).
- [x] Lighthouse CI (mobile, laboratório, mediana de 3) nas 9 páginas: SEO 100,
      Acessibilidade 100, Boas Práticas 100; Performance não mensurável neste ambiente por
      causa da injeção do antivírus — ver `docs/HOMOLOGACAO.md`, seção 4.6.
- [x] Auditoria visual programática sem achados; **55 capturas** em `docs/screenshots/`
      (inclui 320 px).
- [x] `web.config` validado por interpretador das regras (precedência de `/.well-known/`,
      `stopProcessing`, condições, ações, query, 404, estáticos, loops) —
      `tests/e2e/deploy-config.spec.ts`.
- [x] Nenhum dado interno (`src/config/internal.ts`) no pacote `dist/` —
      `scripts/verificar-dados-publicos.mjs` e `tests/e2e/public-bundle.spec.ts`.
- [x] Links de contato centralizados e validados; ausência da identidade antiga.
- [x] Conteúdo crítico disponível sem JavaScript.
- [x] Nenhum segredo, token ou dado pessoal no repositório ou no build.
- [x] Documentação técnica completa (`README.md` e `docs/`).
