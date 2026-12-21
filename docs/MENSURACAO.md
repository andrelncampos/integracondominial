# Mensuração de conversão e acompanhamento comercial

Como medir o que o site **efetivamente** permite observar, sem confundir tráfego com
resultado comercial e sem inventar dados.

## 1. O que o site pode e não pode medir

| Nível | Definição | Observável pelo site? |
|---|---|---|
| Impressão orgânica | página exibida no Google | **Não** — depende do Google Search Console |
| Clique orgânico | visita vinda da busca | **Não** — depende do Search Console |
| Clique para WhatsApp | visitante clicou em um CTA de WhatsApp | **Sim** (evento no navegador, quando o analytics estiver ativo) |
| Conversa iniciada | visitante enviou a mensagem no WhatsApp | **Não** — acontece fora do site |
| Lead qualificado | conversa com condomínio real e necessidade identificada | **Não** — registro manual |
| Reunião comercial | conversa agendada/realizada | **Não** — registro manual |
| Proposta apresentada | proposta enviada | **Não** — registro manual |
| Contrato conquistado | contrato assinado | **Não** — registro manual |

O site **não** afirma verificar envio efetivo de mensagem nem contratação. Nenhum dado
pessoal é enviado ao analytics: apenas nome do evento, contexto do componente e caminho
da página.

## 2. Indicadores

**Orgânicos (Google Search Console):** impressões, cliques, CTR, consultas que geram
descoberta, páginas de entrada, Core Web Vitals de campo.

**De intenção no site (GA4, quando ativado):** cliques em WhatsApp por página/contexto,
abertura do assistente, cliques para o Google e para o Instagram.

**Comerciais (registro manual):** contatos recebidos, conversas qualificadas, reuniões,
propostas, contratos — separados por origem (site, Instagram, Google, indicação).

## 3. Eventos semânticos implementados

Os elementos já carregam `data-analytics-event` e `data-analytics-context` no HTML
(sem custo de JavaScript). Quando o analytics está desligado, nada é enviado.

| Evento | Quando dispara | Contextos |
|---|---|---|
| `whatsapp_cta_click` | clique em qualquer CTA de WhatsApp | `header`, `mobile_menu`, `float`, `hero`, `page_header`, `sidebar`, `cta_section`, `contact_aside`, `contact_channels`, `contact_assistant_fallback`, `footer` |
| `contact_assistant_open` | assistente hidratado/visível | `assistant` |
| `contact_assistant_whatsapp_click` | clique no botão que abre o WhatsApp com a mensagem | `assistant` |
| `google_reviews_click` | clique para o Perfil da Empresa no Google | `hero`, `reputation`, `page_header`, `sidebar`, `contact_channels`, `footer` |
| `instagram_click` | clique para o Instagram | `contact_channels`, `footer` |

Payload enviado ao GA4: `event_category: 'cta'`, `context`, `page_path`. **Nunca** são
enviados: conteúdo da mensagem, campos digitados, nome do condomínio, dados pessoais.

### Como ativar (somente com autorização do responsável)

1. Obter o identificador GA4 (`G-XXXXXXX`).
2. **Desligar a medição automática de cliques externos** no fluxo de dados
   (`Administrador → Fluxos de dados → … → Medição otimizada → Cliques em links externos:
   desativado`). Essa medição automática envia o endereço de destino do link
   (`link_url`), o que inclui o texto pré-preenchido do WhatsApp. A medição de cliques do
   site é feita pelos eventos semânticos acima.
3. Opcional e recomendado: em `Administrador → Fluxos de dados → Configurações de
   retenção/ocultação de dados`, ocultar os parâmetros de consulta `text` e `phone` dos
   campos de URL.
4. Definir no build: `PUBLIC_ANALYTICS_ENABLED=true` e `PUBLIC_GA4_MEASUREMENT_ID=G-XXXXXXX`
   (ver `.env.example`).
5. Revisar a política de privacidade e, se necessário, apresentar consentimento.
6. Publicar e conferir os eventos em Tempo real / DebugView; no DevTools (Network,
   filtro `collect`), confirmar que nenhum texto digitado no assistente aparece no
   payload.

Enquanto isso não acontece, o site funciona integralmente sem analytics e sem cookies.

**Proteção já implementada no site:** o texto digitado no assistente nunca é escrito no
`href` de um link — quando há texto do visitante, o botão abre o WhatsApp por
`window.open` com a mensagem montada em memória. Assim, mesmo com a medição automática de
cliques ligada por engano, o conteúdo digitado não aparece em `link_url`. Há teste
automatizado para isso (`tests/e2e/contact-assistant.spec.ts`).

## 2.1 Origem declarada da visita (`utm_source`)

Links de divulgação padronizados (configurar nos canais externos):

| Canal | Link |
|---|---|
| Perfil da Empresa no Google | `https://integracondominial.com.br/?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa` |
| Instagram (bio) | `https://integracondominial.com.br/?utm_source=instagram&utm_medium=social&utm_campaign=bio` |
| LinkedIn | `https://integracondominial.com.br/?utm_source=linkedin&utm_medium=social&utm_campaign=perfil_profissional` |
| WhatsApp Business (site) | `https://integracondominial.com.br/?utm_source=whatsapp&utm_medium=social&utm_campaign=perfil` |
| Indicação (link enviado por parceiro/cliente) | `https://integracondominial.com.br/?utm_source=indicacao&utm_medium=referral&utm_campaign=indicacao` |

Como funciona:

- o site lê `utm_source` **da página de entrada** (um `utm_source` válido tem prioridade
  sobre o parâmetro interno) e reconhece apenas a lista permitida (`google`, `instagram`,
  `linkedin`, `facebook`, `whatsapp`, `indicacao`);
- a saudação dos links de WhatsApp passa a dizer “conheci a Íntegra **pelo Instagram**” —
  é isso que qualifica a conversa no WhatsApp, onde não há atribuição automática;
- **a origem acompanha a navegação interna** por um parâmetro próprio:
  `/?utm_source=instagram` → `/sindico-profissional/?origem=instagram`. Só a fonte
  normalizada viaja (nunca o UTM cru), os demais parâmetros e o fragmento são preservados,
  e links externos, `/_astro/` e arquivos (sitemap, robots, imagens) não recebem nada;
- nada é gravado (sem cookies, `localStorage` ou `sessionStorage`), não há identificador de
  visitante e a **URL canônica, o Open Graph e o sitemap não mudam**;
- valores desconhecidos ou maliciosos são ignorados — a mensagem volta a “pelo site”;
- sem JavaScript o site continua funcionando: os links servidos no HTML não têm `origem` e
  a mensagem permanece a padrão.

## 4. Processo manual de acompanhamento (planilha simples)

Modelo pronto: `docs/contatos-comerciais.csv` (abre no Google Sheets e no Excel). Uma
linha por contato recebido:

| Coluna | Conteúdo |
|---|---|
| Data do contato | data do primeiro contato |
| Origem | `site`, `instagram`, `google`, `linkedin`, `whatsapp`, `indicação`, `outro` |
| Página de entrada | `/`, `/sindico-profissional/`, `/conselheira-profissional/`, `/guias/…`, `/sobre/`, `/contato/` |
| Canal | WhatsApp, telefone, Instagram, LinkedIn |
| Identificação | nome do condomínio ou contato (mínimo necessário) |
| Cidade | cidade informada |
| Serviço de interesse | sindicatura profissional, conselheira profissional, outro |
| Necessidade | resumo em uma linha |
| Situação | `contato`, `qualificado`, `reunião`, `proposta`, `contrato`, `sem aderência` |
| Proposta apresentada | `sim`/`não` + data |
| Contrato fechado | `sim`/`não` |
| Observações | próximo passo (apenas o necessário) |

Regras simples: atualizar a planilha no mesmo dia do contato; revisar semanalmente as
etapas abertas; revisar mensalmente origem × etapa para decidir conteúdo e prioridades.
Nenhum dado sensível de moradores deve ser registrado.

## 5. Rotina de leitura dos números

- **Semanal:** novos contatos por origem; etapas abertas.
- **Mensal:** cliques em WhatsApp × contatos recebidos (indica se o clique vira conversa);
  páginas de entrada que mais geram contato; dúvidas recorrentes (insumo para conteúdo).
- **Trimestral:** propostas e contratos; decisão sobre novos conteúdos ou funcionalidades
  com base em evidências reais (ver `docs/AUDITORIA_PREMIUM.md`, seção 17).

## 6. Limites desta mensuração

- Clique em WhatsApp **não** é conversa iniciada; parte dos visitantes abre o WhatsApp e
  não envia a mensagem.
- Sem backend, não há atribuição automática de origem dentro do WhatsApp — a origem vem
  do contexto da mensagem inicial e do registro manual.
- O Search Console só terá dados após a publicação e a indexação.
- Nenhuma meta de posicionamento ou conversão foi fixada sem base histórica.
