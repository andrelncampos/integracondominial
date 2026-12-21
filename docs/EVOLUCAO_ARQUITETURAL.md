# Evolução arquitetural

Como o site pode ganhar funcionalidades dinâmicas no futuro **sem** reconstruir o que
já existe. A versão atual é 100% estática e isso é intencional (KISS, custo zero,
hospedagem compartilhada).

## 1. Arquitetura atual

```
Navegador
   │
   ├─ HTML estático pré-renderizado (Astro SSG) ── conteúdo completo sem JS
   ├─ CSS único com hash (/_astro/*.css)         ── design tokens + utilitários
   ├─ Fontes WOFF2 locais                         ── sem CDN externo
   └─ Ilha React (client:visible) apenas em /contato/
         └─ ContactAssistant: valida, compõe mensagem e abre o wa.me
                                                      (nenhuma chamada de rede)
```

- **Sem backend, banco, autenticação, CMS ou processos contínuos.**
- Dados institucionais em `src/config/business.ts`; conteúdo em `src/content/*.ts`.
- Componentes visuais não conhecem regras de persistência: recebem dados por props e
  emitem links/eventos.
- URLs públicas estáveis (`/`, `/sindico-profissional/`, `/conselheira-profissional/`,
  `/sobre/`, `/contato/`, `/privacidade/`).

## 2. Estratégia de introdução futura de ASP.NET Core

Cenário-alvo (somente quando houver necessidade real, ex.: área do condomínio,
formulários persistidos, painel administrativo):

1. Criar um projeto **ASP.NET Core** que sirva o build estático a partir de `wwwroot/`:
   ```csharp
   var builder = WebApplication.CreateBuilder(args);
   var app = builder.Build();

   app.UseDefaultFiles();          // index.html por diretório
   app.UseStaticFiles();           // CSS, JS, fontes, imagens

   app.MapControllers();           // endpoints REST em /api/*

   app.MapFallbackToFile("404.html"); // 404 para rotas desconhecidas
   app.Run();
   ```
2. Copiar o conteúdo de `dist/` para `wwwroot/` no build (script de CI ou
   `npm run build` + cópia). O `web.config` de IIS deixa de ser necessário quando o
   ASP.NET Core assume o host (o `web.config` gerado pelo publish do .NET cuida do
   roteamento).
3. **Nada muda no frontend público**: as páginas continuam estáticas e pré-renderizadas;
   o domínio, as URLs e o Design System permanecem os mesmos.

## 3. API REST no mesmo domínio

- Endpoints sob `/api/...` no mesmo domínio → **sem CORS**, cookies de sessão no mesmo
  sítio, sem custo de novo certificado ou subdomínio.
- Contratos: tipos em `src/types/` (ex.: `src/types/api.ts`) descrevem os payloads.
- O frontend chama a API apenas em ilhas React que precisem de dados dinâmicos; o
  restante continua HTML estático (hidratação seletiva).
- O assistente de contato pode evoluir para enviar a mensagem a um endpoint
  (`POST /api/contato`) mantendo o fallback atual de WhatsApp — o componente já isola
  validação e composição da mensagem em funções puras.

## 4. Preservação das páginas estáticas

- Astro continua gerando HTML em build; o ASP.NET Core apenas serve os arquivos.
- Páginas novas que exijam dados em tempo de requisição podem usar renderização sob
  demanda (`output: 'server'`/`hybrid` no Astro com adapter Node), mas isso é opcional:
  a arquitetura atual não impede adicionar depois.
- `trailingSlash: 'always'` e `build.format: 'directory'` continuam válidos com
  `UseDefaultFiles()`.

## 5. Reutilização do Design System

- `src/styles/tokens.css` + `global.css` são agnósticos de framework: valem para
  qualquer página Astro, ilha React ou, se necessário, Razor/Blazor.
- `src/components/ui/*` (Button, Input, Label, Card) são React e podem ser reutilizados
  em novas ilhas ou em um futuro painel administrativo React.
- `src/lib/utils.ts` (`cn`) e `button-variants.ts` (cva) centralizam a composição de
  classes.

## 6. PostgreSQL — somente quando necessário

- Não há banco hoje. Introduzir apenas quando existir dado que precise persistir
  (ex.: cadastro de condomínios, histórico de propostas, usuários).
- Nesse momento: ASP.NET Core + EF Core + PostgreSQL, com migrações versionadas e
  segredos em configuração de ambiente (nunca no repositório).
- O site público não depende do banco para renderizar: continua estático.

## 7. Decisões que evitam retrabalho

| Decisão atual | Por que evita retrabalho |
|---|---|
| Dados institucionais centralizados | trocar telefone/redes/nota do Google em um único arquivo |
| URLs e canonical consistentes | não quebra SEO ao migrar de hospedagem |
| Conteúdo em HTML estático | indexável e rápido em qualquer host |
| Ilha React isolada por responsabilidade | pode ganhar chamadas de API sem afetar o resto |
| `web.config` mínimo e sem URL Rewrite obrigatório | funciona em IIS compartilhado e é dispensável no ASP.NET Core |
| Fontes e imagens locais | sem dependência de CDN/terceiros que possam sumir |
| Analytics desligado por padrão | ativação futura é uma variável de build, sem tocar no código |
| Tipos TypeScript nos contratos de dados | consumir uma API REST futura fica tipado e previsível |

## 8. O que NÃO fazer

- Não transformar o site em SPA.
- Não introduzir CMS externo, microsserviços, Docker ou banco antes de necessidade real.
- Não duplicar dados institucionais em componentes.
- Não criar abstrações de API/serviço sem consumidor concreto.
