# Publicação — SmarterASP.NET (IIS compartilhado)

Procedimento para publicar o site na conta existente do plano **.NET Premium** da
SmarterASP.NET, sem custo adicional e sem runtime Node.js/ASP.NET em produção.

> **Nada foi alterado na infraestrutura real.** Este documento descreve o processo;
> a publicação e as mudanças de DNS/hospedagem dependem de autorização e acesso do
> proprietário.

## 1. Build

```bash
npm ci                # instalação reproduzível a partir do package-lock.json
npm run build         # gera dist/
npm run check         # opcional: tipos
npm run test          # opcional: testes E2E (sobe build + preview)
```

Conteúdo de `dist/` após o build:

```
index.html
sindico-profissional/index.html
conselheira-profissional/index.html
guias/index.html
guias/quanto-custa-sindico-profissional/index.html
guias/troca-de-gestao-condominial/index.html
sobre/index.html
contato/index.html
privacidade/index.html
404.html
robots.txt
sitemap-index.xml
sitemap-0.xml
site.webmanifest
favicon.ico  favicon-32.png  favicon-96.png  apple-touch-icon.png
icon-192.png  icon-512.png  og-image.png  logo-integra.jpg
web.config
_astro/   (CSS, JS da ilha, fontes WOFF2 com hash)
```

O build é feito **na máquina de desenvolvimento/CI**. O servidor de produção só recebe
arquivos estáticos — não precisa de Node.js, npm, Docker, banco ou processos em segundo plano.

## 2. Implantação no SmarterASP.NET

1. Acesse o painel de controle da conta (hospedagem do domínio `integracondominial.com.br`).
2. Confirme o diretório raiz do site (normalmente `wwwroot` ou `httpdocs`).
3. Envie **todo o conteúdo de `dist/`** para esse diretório, preservando a estrutura de
   pastas (FTP, WebDeploy ou o gerenciador de arquivos do painel).
   - Envie também `web.config` e a pasta `_astro/`.
   - Não envie `node_modules/`, `src/`, `tests/`, `docs/`.
4. Confirme que o domínio está apontado para a hospedagem (DNS: registro `A` para o IP
   fornecido e/ou `CNAME` para o host do plano; usar os valores exatos do painel).
5. Não é necessário instalar nada no servidor.

### Publicação automatizada (Web Deploy)

O envio pode ser feito pelo script `scripts/publicar-webdeploy.ps1`, que usa a API
Microsoft Web Deploy V3 instalada na máquina (`C:\Program Files\IIS\Microsoft Web Deploy V3`):

```powershell
# Windows PowerShell 5.1 (powershell.exe), não pwsh
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-webdeploy.ps1 -UsarSegredoLocal
```

O script:
1. roda `npm run build` e gera `dist/`;
2. confere o pacote (arquivos obrigatórios, `_astro/` e marcadores do `web.config`); pacote reprovado não é enviado;
3. envia por Web Deploy (`contentPath`, autenticação Basic, `DoNotDelete`, regra `AppOffline`, sem AppPool/Content/Certificate) para o site IIS `andrelncampos-005-site7`;
4. verifica por HTTP a URL pública (`https://integracondominial.com.br`) e a temporária (`https://andrelncampos-005-site7.ftempurl.com`): páginas, `robots.txt`, sitemap, manifesto e um CSS/JS de `/_astro/`; `/web.config` e URL inexistente precisam responder **404**.

Códigos de saída: `0` publicado e verificado · `2` pacote inválido (nada enviado) · `3` enviado, verificação falhou · `4` pré-requisito ausente ou credencial recusada (nada enviado).

Para conferir o pacote sem enviar: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-webdeploy.ps1 -SomentePacote`.

Credenciais ficam em `secret/webdeploy-secret.md` (local, ignorado pelo Git). A senha é a do campo **VS Webdeploy** do painel, não a do FTP. Web Deploy grava arquivos e não inicia application pool parado: se o site responder 503 com arquivo estático fora do ar, faça restart no painel.

### Publicação alternativa (FTP sobre TLS)

Quando o Web Deploy é recusado, o envio pode ser feito por FTPS (TLS explícito, modo
passivo) para o diretório do site indicado no perfil FTP do painel
(`ftp://win8197.site4now.net:21/integra`):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-ftp.ps1
```

O script reutiliza a mesma conferência de pacote e a mesma verificação HTTP do Web
Deploy. Envia primeiro os arquivos com hash de `/_astro/`, depois os demais e por
último o HTML; não apaga arquivos que só existem no servidor (como `.well-known`).
Credenciais ficam em `secret/ftp-secret.md` (local, ignorado pelo Git), que são
diferentes das do Web Deploy. Use `-SomentePacote` para conferir sem enviar e
`-SemTls` apenas se o FTPS não estiver disponível.

### Atualizações

Repita o build e envie apenas os arquivos alterados (ou todo o `dist/` novamente). Os
arquivos em `_astro/` têm hash no nome: versões antigas podem ser removidas com segurança
após o envio dos novos. O HTML não recebe cache forçado, então a atualização aparece
rapidamente para os visitantes.

### Rollback

1. Antes de cada envio, baixe/compacte o `dist/` atual do servidor (ou guarde o pacote
   anterior localmente com data).
2. Para voltar, envie novamente o pacote anterior por cima do diretório do site.
3. Como o site é estático, o rollback não envolve banco de dados nem migrações.

## 3. HTTPS e domínio canônico

- **HTTPS:** certificado SSL gratuito ativo no painel da SmarterASP.NET (Let's Encrypt)
  para `integracondominial.com.br` e `www.integracondominial.com.br`.
- **Domínio canônico:** `https://integracondominial.com.br/` — os redirecionamentos 301
  ficam no `web.config` (bloco `<rewrite>`), com destino fixo no domínio oficial:
  HTTP → HTTPS, `www` → sem `www`, endereços temporários da hospedagem → domínio oficial,
  `/index.html` → URL canônica e diretórios sem barra → com barra. Parâmetros de consulta
  são preservados e `/.well-known/` fica fora das regras.
- **URL Rewrite:** a SmarterASP.NET disponibiliza o módulo na hospedagem compartilhada
  (artigos oficiais do provedor: KB 1433 e KB 2241). **Os dois scripts de publicação**
  (`publicar-ftp.ps1` e `publicar-webdeploy.ps1`) **sondam o módulo antes de enviar o
  `web.config` definitivo**, pela mesma função do módulo `publicacao-ftp.psm1`: enviam uma
  pasta isolada (`__integra-probe/`) com uma regra própria, conferem o 301 e removem tudo
  no final (inclusive em caso de erro). Se o módulo faltar, apenas essa pasta falha
  (500.19), o site continua no ar e o script aborta sem enviar nada (código `4`). No Web
  Deploy a sondagem usa o transporte FTP — se a credencial FTP não estiver disponível, a
  compatibilidade não pode ser provada e a publicação não continua.
- **Se o módulo não existir:** remova apenas o bloco `<rewrite>…</rewrite>` de
  `public/web.config` e republique; a canonicalização passa a depender do painel
  (domínio principal + "Forçar HTTPS") e do DNS (`www` como CNAME com redirecionamento).
  Registre a pendência operacional.

### 3.1 Rollback de uma publicação que quebre o site

1. Antes do envio, os dois scripts baixam o `web.config` que está no ar para
   `backups/web.config.<data>.bak` (pasta ignorada pelo Git).
2. Se a verificação HTTP falhar depois do envio, o script **restaura sozinho** esse
   `web.config` e termina com código `3` — sinalizando que a versão no ar precisa ser
   conferida antes de repetir.
3. Se o problema for de conteúdo, envie o pacote anterior inteiro por cima do diretório
   (rollback estático, sem banco nem migrações).

## 4. O que o `web.config` já faz

- `defaultDocument` = `index.html` → `/sobre/` serve `sobre/index.html` sem rewrite.
- `rewrite` → a **primeira** regra é `Preserva validacao SSL` (`stopProcessing` + ação
  `None` para `^\.well-known(/|$)`): nenhuma outra regra — barra final, `index.html`,
  HTTPS ou host — toca o caminho usado na validação/renovação de certificados (ACME
  HTTP-01). Depois vêm os redirecionamentos 301 do domínio canônico (ver seção 3).
- `httpErrors` 404 → `404.html` com **status HTTP 404** (sem redirecionar tudo para a home).
  O caminho é relativo à raiz e usa `responseMode="File"`; `ExecuteURL` executa o
  arquivo estático e devolve 200.
- Tipos MIME para `.woff2`, `.webmanifest`, `.webp` e `.avif` (o IIS 10 não
  conhece `.webp`/`.avif` por padrão e responde 404 sem o mapeamento).
- Cabeçalhos `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`.
- Cache de 1 ano para `/_astro/` (arquivos com hash). Fora de `/_astro/`, o
  `web.config` sobrescreve o cache de 1 ano que o host aplica por padrão para
  `Cache-Control: no-cache` (HTML, `robots.txt`, sitemap e manifesto).

Se a hospedagem bloquear alguma seção (por exemplo, `httpErrors` ou `customHeaders`),
remova apenas essa seção — o site continua funcionando. O único módulo opcional usado é o
URL Rewrite (bloco `<rewrite>`).

### 4.1 Antes do envio: dados internos fora do pacote

Os dois scripts rodam `scripts/verificar-dados-publicos.mjs` sobre o pacote **antes** de
qualquer envio: se algum valor de `src/config/internal.ts` aparecer em `dist/` (HTML, JS,
JSON, CSS), a publicação é interrompida (código `2`) e a saída identifica apenas a
categoria e o arquivo — nunca o valor. O mesmo verificador roda em
`tests/e2e/public-bundle.spec.ts` e também no modo `-SomentePacote`, que continua sem
conexão com a hospedagem.

### 4.2 O que o script de publicação verifica após o envio

1. todas as páginas, `robots.txt`, sitemap, manifesto e um arquivo de cada tipo de
   `/_astro/` respondem 200 com o marcador esperado;
2. `/pagina-inexistente/` e `/web.config` respondem **404**;
3. os **301** do domínio canônico conferem destino e preservação de query string:
   `http://` → `https://`, `www` → sem `www`, `/index.html` → URL canônica,
   `/sindico-profissional/index.html` → `/sindico-profissional/`,
   `www…/sobre/?utm_source=google` → `https://integracondominial.com.br/sobre/?utm_source=google`
   e a URL temporária da hospedagem → domínio oficial.

## 5. Validação pós-publicação (obrigatória)

Execute **após** o envio, com o domínio real:

```bash
# Status e redirecionamentos
curl -I https://integracondominial.com.br/
curl -I https://integracondominial.com.br/sobre/
curl -I https://integracondominial.com.br/pagina-inexistente/   # deve responder 404
curl -I http://integracondominial.com.br/                        # 301 -> https://integracondominial.com.br/
curl -I https://www.integracondominial.com.br/                   # 301 -> https://integracondominial.com.br/
curl -I https://integracondominial.com.br/index.html             # 301 -> https://integracondominial.com.br/
curl -I https://integracondominial.com.br/sindico-profissional/index.html  # 301 -> /sindico-profissional/
curl -I https://andrelncampos-005-site7.ftempurl.com/            # 301 -> https://integracondominial.com.br/
curl -sI "https://www.integracondominial.com.br/sobre/?utm_source=google"  # 301 preservando a query

# Arquivos
curl -s https://integracondominial.com.br/robots.txt
curl -s https://integracondominial.com.br/sitemap-index.xml
curl -I https://integracondominial.com.br/og-image.png
```

Checklist manual:

- [ ] Todas as 9 páginas públicas abrem com HTTPS e sem avisos de conteúdo misto.
- [ ] `/sobre/` (com barra) abre; `/sobre` redireciona para `/sobre/`.
- [ ] Os 301 da seção 3.1 respondem com o destino correto, sem loop.
- [ ] URL inexistente exibe a página 404 **com status 404**.
- [ ] Fontes (Inter/Newsreader) carregam do próprio domínio (sem requisições externas).
- [ ] CSS e JS de `/_astro/` retornam 200 e com `Cache-Control` longo.
- [ ] Cabeçalhos de segurança presentes (`curl -I`).
- [ ] CTAs de WhatsApp abrem `https://wa.me/5521980409593` com a mensagem correta.
- [ ] Assistente de contato em `/contato/` compõe e abre o WhatsApp no celular.
- [ ] `robots.txt` e `sitemap-index.xml` acessíveis publicamente.
- [ ] Dados estruturados válidos (teste de resultados enriquecidos do Google / validador
      schema.org) sem erros.
- [ ] Lighthouse em produção (mobile) ≥ 95 em Performance/Acessibilidade/Best Practices e
      100 em SEO — agora com `is-on-https` real.
- [ ] Google Search Console configurado e sitemap enviado.
- [ ] Perfil da Empresa no Google com o link do novo site (com UTM).
- [ ] Instagram, WhatsApp Business e LinkedIn atualizados com o link do site (com UTM).

## 6. Observações sobre a hospedagem

- O plano compartilhado pode aplicar cache de servidor ou compressão próprios; valide o
  `Cache-Control` real com `curl -I`.
- Se a hospedagem servir `404.html` automaticamente, o `httpErrors` continua correto
  (status 404 + página personalizada).
- Não há banco de dados, filas, tarefas agendadas nem variáveis de ambiente obrigatórias
  em produção. O único recurso opcional é o Google Analytics 4 (desligado por padrão;
  para ativar, defina `PUBLIC_ANALYTICS_ENABLED=true` e `PUBLIC_GA4_MEASUREMENT_ID` no
  build — ver `.env.example`).
