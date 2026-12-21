# SEO — Íntegra Gestão Condominial

SEO é tratado como requisito de arquitetura: HTML semântico, conteúdo pré-renderizado,
metadados por página, dados estruturados factuais e desempenho como base.

## 1. Origem canônica e política de URLs

- Origem: `https://integracondominial.com.br` (`site` em `astro.config.mjs`).
- `trailingSlash: 'always'` + `build.format: 'directory'` → cada rota gera
  `<rota>/index.html` (`/sobre/index.html`).
- Canonical absoluto por página: `https://integracondominial.com.br<rota>/`.
- Sitemap, breadcrumbs, links internos e canonical usam exatamente a mesma forma.

### 1.1 Redirecionamentos permanentes (301) no `web.config`

Implementados com o módulo **IIS URL Rewrite**, que a SmarterASP.NET disponibiliza na
hospedagem compartilhada (artigos oficiais do provedor: KB 1433 e KB 2241). Antes de
enviar o `web.config` definitivo, o script de publicação sonda o módulo em uma pasta de
teste isolada (`__integra-probe/`): se o módulo faltar, apenas essa pasta falha e o site
continua no ar — ver `docs/DEPLOYMENT.md`, seção 3.

| Requisição | Resposta |
|---|---|
| `http://integracondominial.com.br/…` | 301 → `https://integracondominial.com.br/…` |
| `https://www.integracondominial.com.br/…` | 301 → `https://integracondominial.com.br/…` |
| `https://<endereço temporário da hospedagem>/…` | 301 → `https://integracondominial.com.br/…` |
| `https://integracondominial.com.br/index.html` | 301 → `https://integracondominial.com.br/` |
| `https://integracondominial.com.br/sindico-profissional/index.html` | 301 → `https://integracondominial.com.br/sindico-profissional/` |
| `https://integracondominial.com.br/sobre` (diretório sem barra) | 301 → `https://integracondominial.com.br/sobre/` |
| `https://integracondominial.com.br/pagina-inexistente/` | 404 com a página própria |
| `/.well-known/…` (validação de certificados) | não é redirecionado |

Garantias do desenho:

- **`/.well-known/` tem precedência sobre tudo:** a primeira regra (`Preserva validacao
  SSL`, `stopProcessing` + ação `None` para `^\.well-known(/|$)`) encerra a avaliação das
  demais — nenhum redirecionamento, em HTTP ou HTTPS, toca o caminho usado na
  validação/renovação de certificados (ACME HTTP-01);
- o destino é **sempre** o domínio oficial escrito no `web.config` — o cabeçalho `Host`
  do visitante nunca é usado para montar o destino (evita open redirect);
- `appendQueryString="true"` preserva parâmetros de consulta (inclusive UTMs);
- as regras de barra final e de `/index.html` vêm antes da regra de host/HTTPS, para que
  o caso comum resolva em um único salto;
- `/index.html` explícito é redirecionado, mas o documento padrão resolvido pelo IIS
  (`/` e `/pasta/`) não casa com essas regras;
- recursos estáticos (`/_astro/`, fontes, imagens, `robots.txt`, sitemap) são servidos
  normalmente em HTTPS; apenas o `Host`/esquema canônicos são normalizados;
- a página 404 continua respondendo 404 — nenhuma URL inexistente vira redirecionamento.

**Limite conhecido:** a validação real dos 301 depende do servidor. O script de publicação
confere os destinos após o envio (`Invoke-VerificacaoRedirecionamentos`); os testes locais
validam o `web.config` estaticamente (`tests/e2e/deploy-config.spec.ts`).

## 2. Arquitetura de páginas, intenção de busca e metadados

| URL | Intenção principal | Intenções secundárias | Título | H1 | Objetivo de conversão |
|---|---|---|---|---|---|
| `/` | gestão condominial em Teresópolis · empresa de gestão condominial em Teresópolis | Íntegra Gestão Condominial; sindicatura e conselheira profissional | Gestão Condominial em Teresópolis \| Íntegra Gestão Condominial | Gestão condominial com integridade em Teresópolis. | CTA de proposta na primeira dobra + reputação datada |
| `/sindico-profissional/` | síndico profissional em Teresópolis · contratar síndico profissional | quanto custa; como contratar; como escolher; síndico externo; como apresentar à assembleia | Síndico profissional em Teresópolis \| Íntegra Gestão Condominial | Síndico profissional em Teresópolis | Página comercial principal: proposta pelo WhatsApp |
| `/conselheira-profissional/` | conselheira profissional para condomínios · apoio à governança condominial em Teresópolis | papel do conselho; quando considerar; escopo | Conselheira profissional em Teresópolis \| Íntegra Gestão Condominial | Conselheira profissional: apoio à governança do condomínio | Conversa sobre governança; encaminha à sindicatura |
| `/guias/` | guias de gestão condominial (índice editorial) | — | Guias sobre gestão condominial \| Íntegra Gestão Condominial | Guias sobre gestão condominial | Distribui para os guias e para os serviços |
| `/guias/quanto-custa-sindico-profissional/` | quanto custa um síndico profissional | o que está incluído; como comparar propostas; formas de contratação | Quanto custa um síndico profissional? \| Íntegra Gestão Condominial | Quanto custa um síndico profissional? | Informar e encaminhar para a proposta |
| `/guias/troca-de-gestao-condominial/` | como preparar a troca de gestão do condomínio | documentos; assembleia; passagem de acessos; comunicação | Como preparar a troca de gestão do condomínio \| Íntegra Gestão Condominial | Como preparar a troca de gestão do condomínio | Apoiar a decisão e encaminhar para a proposta |
| `/sobre/` | Íntegra Gestão Condominial · Júlio Rebello · Rosana Rebello | quem somos; valores; região de atendimento | Sobre a Íntegra Gestão Condominial \| Júlio e Rosana Rebello | Sobre a Íntegra Gestão Condominial | Construir confiança e encaminhar ao contato |
| `/contato/` | contato com a Íntegra · proposta de gestão condominial · contratação de síndico profissional | canais oficiais; WhatsApp | Contato e proposta de gestão condominial \| Íntegra Gestão Condominial | Fale com a Íntegra Gestão Condominial | CTA direta de WhatsApp na primeira dobra (inclusive mobile) |
| `/privacidade/` | — | — | Política de Privacidade \| Íntegra Gestão Condominial | Política de Privacidade | Transparência; sem intenção de busca |
| `/404.html` | — | — | Página não encontrada \| Íntegra Gestão Condominial | Página não encontrada | Recuperar a navegação (`noindex, follow`, sem canonical) |

Cada página tem **uma** intenção principal, um único `<h1>` e um `<title>`/`description`
únicos (verificados por teste automatizado). Não há páginas geradas em massa nem
variações para cidades sem atuação confirmada.

**Separação de intenções (correção da sobreposição):** a página inicial passou a mirar
*gestão condominial em Teresópolis* (intenção de empresa/serviço) e a página de
sindicatura concentra *síndico profissional em Teresópolis* / *contratar síndico
profissional* (intenção comercial de contratação). Antes, as duas disputavam a mesma
consulta.

**Decisão sobre `/conselheira-profissional/`:** mantida como página própria (rota da
especificação original) por ter intenção distinta e conteúdo útil (papel do conselho,
atuação da conselheira profissional, quando considerar, escopo definido, FAQ). A
alternativa de fundir a apresentação de Rosana em `/sobre/` foi avaliada e descartada
por eliminar uma intenção específica; a página recebeu CTA no cabeçalho, link cruzado
para a sindicatura e linguagem factual.

**Decisão sobre a área editorial (`/guias/`):** dois guias foram publicados, cada um com
intenção própria que não estava respondida em profundidade nas páginas comerciais —
*quanto custa um síndico profissional* (antes só um item de FAQ) e *como preparar a troca
de gestão* (assunto não coberto). *Como contratar um síndico profissional* foi avaliado e
**não** virou página própria: a intenção já é atendida por `/sindico-profissional/`.
*Síndico profissional ou síndico morador* e *síndico profissional x administradora*
seguem respondidos no FAQ da home e da sindicatura.

## 2.1 Pesquisa de intenções e concorrência local (20/12/2026)

Pesquisa **qualitativa** via busca web (Exa). **Sem ferramenta de volume de busca**:
nenhum volume, dificuldade ou posição foi estimado.

| Site | Tipo | Localidade | Observação |
|---|---|---|---|
| RNC Síndico Profissional (LinkedIn/CNPJ) | concorrente direto | Teresópolis/RJ | síndico profissional e auditor de contas; nenhum site próprio localizado |
| Ibriks (ibriks.com) | concorrente direto | Rio de Janeiro + Região Serrana | landing page com estatísticas não verificáveis e formulário de 6 campos obrigatórios |
| Exitus Imobiliária (exitus.adm.br) | administradora com página local | Teresópolis/RJ | página "Administração de condomínios em Teresópolis com gestão verificável", site moderno |
| Alpes Administradora | administradora | Teresópolis/RJ | página técnica extensa, site antigo; endereço e CRECI publicados |
| Condomax | administradora | Teresópolis/RJ | institucional, foco em história e app do condomínio |
| Passos Administradora | administradora | não confirmada | site institucional simples, foco em missão |
| Pravda Administradora | administradora | não confirmada | discurso de confiança e tecnologia |
| ABIM Administradora | administradora | não confirmada | tradição ("desde 1980") |
| GAIA | administradora | não confirmada | administração e locação |
| Diretórios e perfis individuais | diretórios/individuais | — | perfis de síndicos profissionais em redes e diretórios, sem site próprio |

Leitura qualitativa:

- **Administradoras dominam "administração de condomínios"**, inclusive com página local
  moderna (Exitus). A Íntegra não compete nesse termo: posiciona-se em *síndico
  profissional* e *gestão condominial*, e explica a diferença no FAQ.
- **Síndico profissional local com site próprio é raro**: o concorrente direto
  identificado em Teresópolis tem presença apenas em rede social/diretório.
- **Credibilidade**: concorrentes usam tradição, números não verificáveis ou listas de
  serviços; a Íntegra usa nota do Google com data e link, nomeia os profissionais e
  descreve escopo.
- **Atrito**: formulários longos e obrigatórios aparecem nos concorrentes; a Íntegra
  oferece WhatsApp direto e assistente sem campos obrigatórios.
- **Diferenciação aplicada**: guias que respondem às dúvidas de decisão (custo e troca de
  gestão), escopo escrito em contrato, conselho e assembleia como parte do processo e
  linguagem sem superlativos.

> A ausência de outros concorrentes nesta pesquisa não prova que eles não existam: a
> busca foi limitada e qualitativa.

## 3. Metadados (por página)

Implementados em `src/components/seo/Seo.astro`:

- `<title>` único (≤ 75 caracteres), `<meta name="description">` natural (70–200 caracteres);
- `<link rel="canonical">` absoluto; `robots: index, follow` (404: `noindex, follow`);
- Open Graph (`og:type`, `og:site_name`, `og:locale=pt_BR`, `og:title`, `og:description`,
  `og:url`, `og:image` 1200×630, `og:image:alt`);
- Twitter Card `summary_large_image`;
- `lang="pt-BR"`, `theme-color`, favicons (`/favicon.ico`, `/favicon-32.png`,
  `/favicon-96.png`, `/apple-touch-icon.png`), `site.webmanifest`;
- **sem** `meta keywords`, sem texto invisível, sem cloaking.

Os limites de caracteres acima são heurística de exibição nos resultados de busca, não
exigências do Google: o critério editorial é o título ser único, natural e representativo.

`public/og-image.png` é gerada por `scripts/generate-og.mjs` com as fontes locais. Os
ícones são derivados da logomarca oficial por `scripts/generate-favicons.mjs` — o
`favicon-96.png` atende à recomendação do Google de um ícone com pelo menos 48×48
(múltiplo de 48).

## 4. SEO local

- Foco em **Teresópolis, RJ** — única região de atendimento confirmada. O site não
  anuncia outras cidades.
- Expressões trabalhadas naturalmente: *síndico profissional em Teresópolis*, *gestão
  condominial em Teresópolis*, *gestão profissional de condomínios*, *síndico para
  condomínio residencial*, *Íntegra Gestão Condominial*, *Júlio Rebello síndico
  profissional*, *quanto custa um síndico profissional*, *conselheira profissional*.
- Consistência de NAP (nome, canal, localidade) em site, rodapé, `/contato/` e dados
  estruturados, a partir de `src/config/business.ts`.
- Não publicamos endereço completo nem horários: não há confirmação de escritório
  aberto ao público nem de expediente.
- Conteúdo orientado à decisão em `/sindico-profissional/`: quando considerar, o que uma
  gestão profissional contribui, como apresentar a contratação ao conselho e à
  assembleia, o que ajuda a pedir uma proposta, custo (sem preço inventado).

## 5. Dados estruturados (JSON-LD)

Gerados por `src/lib/schema.ts`, um único `@graph` por página (`JsonLd.astro`):

| Tipo | Onde | Observação |
|---|---|---|
| `Organization` | todas | `@id` estável `https://integracondominial.com.br/#organization`, telefone, `areaServed` Teresópolis, `logo` = `/logo-integra.jpg` (512×512), `sameAs` = Instagram + Perfil no Google |
| `WebSite` | todas | publisher → organização |
| `WebPage` / `AboutPage` / `ContactPage` | todas | `isPartOf` WebSite, `about` organização |
| `Person` | `/`, `/sobre/`, páginas de serviço | Júlio Rebello (`sameAs` LinkedIn) e Rosana Rebello (sem `sameAs`) |
| `Service` | `/`, `/sindico-profissional/`, `/conselheira-profissional/` | prestador = organização ou Rosana |
| `BreadcrumbList` | páginas internas | espelha os breadcrumbs visíveis |

Decisões explícitas:

- **`Organization` e não `LocalBusiness`/`ProfessionalService`:** a marcação de negócio
  local exige endereço e horário reais; como não há endereço público confirmado, a
  localidade entra como `areaServed`. Quando o Perfil da Empresa confirmar endereço e
  horários, o tipo especializado pode ser acrescentado sem mudar o `@id`.
- **LinkedIn fora do `sameAs` da organização:** é perfil pessoal de Júlio Rebello e
  aparece apenas no `Person` correspondente.
- **Não** emitimos `Review` nem `AggregateRating` da própria empresa (evita estrelas
  indevidas e está alinhado às diretrizes do Google). A nota 5,0/16 é exibida apenas
  como texto com fonte e data.
- **Não** emitimos `FAQPage`: o rich result de FAQ está restrito a sites governamentais
  e de saúde; a marcação seria semanticamente válida, mas sem benefício prático.
- **Guias** (`/guias/…`) usam `WebPage` + `BreadcrumbList` com o mesmo `@graph` das demais
  páginas. Não emitimos `Article`: exigiria `author` e `datePublished` reais, e o conteúdo
  é institucional, sem autoria individual confirmada nem data de publicação.
- Nenhuma propriedade sem fato confirmado: sem CNPJ, `address`, `streetAddress`,
  `postalCode`, `openingHours`, `priceRange`, `geo`, `award` ou `foundingDate`.
- `Review`/`AggregateRating`, `LocalBusiness`/`ProfessionalService`, `address` e
  propriedades inventadas são bloqueados por teste (`tests/e2e/seo.spec.ts`).

## 6. Sitemap e robots

- `@astrojs/sitemap` gera `dist/sitemap-index.xml` + `dist/sitemap-0.xml` com todas as
  páginas públicas (a 404 é filtrada).
- `src/pages/robots.txt.ts` gera:
  ```
  User-agent: *
  Allow: /

  Sitemap: https://integracondominial.com.br/sitemap-index.xml
  ```
- Ambos validados em `tests/e2e/seo.spec.ts`.

## 7. Conteúdo e semântica

- Conteúdo principal 100% pré-renderizado (funciona sem JavaScript).
- Hierarquia de headings sem saltos (teste automatizado).
- `alt`/`aria-label` descritivos: fotografia do hero com `alt` descritivo e menção a
  "imagem ilustrativa"; faixa decorativa com `alt=""` e legenda visível de imagem
  ilustrativa; todas as imagens com `width`/`height`.
- Links internos com texto descritivo; externos com `rel="noopener noreferrer"` e aviso
  de nova aba para leitores de tela.
- Sem conteúdo duplicado entre páginas; respostas do FAQ são específicas por página.
- Medida de texto limitada (`68ch` no texto corrido, `max-w-prose` em FAQ, reputação e
  valores) para legibilidade editorial.

## 7.1 Perfil da Empresa no Google e canais oficiais (ações do proprietário)

O posicionamento local depende de fatores externos ao site (relevância, distância e
destaque do perfil). Ações documentadas em `docs/AUDITORIA_PREMIUM.md`, seção 16:
vincular o site ao perfil, revisar categorias e serviços, corrigir horários, confirmar
atendimento presencial, atualizar Instagram/WhatsApp/LinkedIn e manter a identidade
digital uniforme. Nenhuma dessas ações foi executada automaticamente.

**Autoridade local legítima (sugestões):** associações de moradores e de condomínios de
Teresópolis, parceiros que já indicam a Íntegra (administradoras, advogados
condominiais, contadores), diretórios locais relevantes e publicações nas redes oficiais.
Não comprar backlinks nem avaliações; não fazer cadastros massivos de baixa qualidade.

## 7.2 Mensuração de busca e conversão

- Orgânico: Google Search Console (impressões, cliques, CTR, consultas, páginas de
  entrada, Core Web Vitals de campo).
- Conversão no site: eventos semânticos opcionais (`whatsapp_cta_click`,
  `contact_assistant_open`, `contact_assistant_whatsapp_click`, `google_reviews_click`,
  `instagram_click`) — sem dados pessoais, desligados por padrão.
- Origem declarada: `utm_source` reconhecido em lista permitida personaliza a saudação do
  WhatsApp (`pelo Instagram`, `pelo Google`…), sem cookies e sem armazenamento; a URL
  canônica não muda com UTM. Detalhes em `docs/MENSURACAO.md`, seção 2.
- Comercial: planilha manual de contatos, reuniões, propostas e contratos
  (`docs/contatos-comerciais.csv`).
- Detalhamento: `docs/MENSURACAO.md`.

## 8. Google Search Console — procedimento (não executado)

Depende de acesso à conta do proprietário; **não** foi realizado nesta entrega.
Passo a passo simplificado para o proprietário: `docs/CHECKLIST_PROPRIETARIO.md`.

1. Acessar Search Console com a conta proprietária do domínio.
2. Adicionar propriedade **Domínio** `integracondominial.com.br` e verificar por DNS
   (registro TXT) — ou usar propriedade de **Prefixo do URL** com o arquivo HTML de
   verificação na raiz de `dist/` (não incluir identificador fictício no repositório).
3. Enviar `https://integracondominial.com.br/sitemap-index.xml`.
4. Inspecionar cada URL (`/`, `/sindico-profissional/`, `/conselheira-profissional/`,
   `/guias/`, `/sobre/`, `/contato/`, `/privacidade/`) e solicitar indexação quando
   pertinente.
5. Acompanhar "Páginas" (indexadas/não indexadas), problemas de rastreamento, consultas,
   impressões, cliques, CTR e posição média.
6. Comparar o desempenho das páginas comerciais e identificar as consultas que
   efetivamente trazem visitantes.
7. Acompanhar Core Web Vitals quando houver dados de campo suficientes.
8. Conferir se o Perfil da Empresa no Google aponta para `https://integracondominial.com.br/`.

**Limites:** o envio do sitemap não garante indexação; a ausência de resultados no
operador `site:` não é prova conclusiva de que a página não foi indexada; nenhum token de
verificação foi inventado nem há declaração de domínio verificado.

## 9. Atualização da reputação e dos dados institucionais

A nota do Google é um dado histórico com data de consulta:

1. Consulte o perfil da empresa no Google e anote nota, número de avaliações e data.
2. Atualize `business.reputation` em `src/config/business.ts`
   (`ratingDisplay`, `ratingValue`, `reviewCount`, `consultedAt`, `consultedAtDisplay`).
3. Rode `npm run build` — o texto do site, o rodapé e os dados estruturados passam a
   refletir os novos valores; não há número replicado em outro arquivo.
4. Se a data mudar, revise o texto de `/privacidade/` apenas se a política mudar.

## 10. Limitações e recomendações

- **Nota alta no Lighthouse não garante posicionamento** — SEO depende de conteúdo,
  autoridade e sinais locais (Perfil da Empresa, avaliações, citações).
- **Sem dados de volume de busca** nesta auditoria (nenhuma ferramenta de palavras-chave
  configurada); a análise de intenções é qualitativa e nenhum número foi estimado.
- **Core Web Vitals de campo (INP, LCP real)** só existem após publicação e tráfego;
  os números atuais são de laboratório.
- **Área editorial pequena e intencional**: dois guias publicados em `/guias/`. Novos guias
  só entram quando houver intenção distinta não atendida e conteúdo real — sem páginas
  artificiais, sem datas de atualização inventadas e sem autoria atribuída sem revisão.
- **Perfil no Google** deve ser atualizado pelo proprietário (link do site, categorias,
  serviços, horários, atendimento presencial) — instruções em
  `docs/AUDITORIA_PREMIUM.md`, seção 16, `docs/CHECKLIST_PROPRIETARIO.md` e
  `docs/CHECKLIST_PRE_PUBLICACAO.md`.
- **Não** usar o antigo subdomínio `negocio.site` em nenhuma comunicação; o teste
  `tests/e2e/links.spec.ts` garante que ele não aparece no HTML.
- **Dados estruturados de negócio local** (LocalBusiness/ProfessionalService) ficam
  condicionados à confirmação de endereço e horários; até então, apenas `Organization`
  com `areaServed`.
