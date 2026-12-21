# Funcoes comuns da publicacao da Integra Gestao Condominial.
#
# O modulo NAO conhece transporte: confere o pacote, valida o modelo de
# hospedagem declarado no web.config e roda a verificacao HTTP. O envio e
# responsabilidade dos scripts de transporte (publicar-webdeploy.ps1 e
# publicar-ftp.ps1).
#
# Texto em ASCII: o Windows PowerShell 5.1 le .ps1 sem BOM como ANSI.

Set-StrictMode -Version Latest

$script:Raiz = Split-Path -Parent $PSScriptRoot
$script:PacotePadrao = Join-Path $script:Raiz 'dist'
$script:MarcadorSite = '<html lang="pt-BR">'

# Marcadores do modelo estatico no web.config: documento padrao, erro 404
# personalizado, tipos MIME de fontes/manifesto/imagens e cache longo dos
# arquivos com hash em /_astro/.
$script:MarcadoresHospedagem = @(
    '<defaultDocument>',
    '<add value="index.html" />',
    '<httpErrors',
    '<mimeMap fileExtension=".woff2"',
    '<mimeMap fileExtension=".webp"',
    '<mimeMap fileExtension=".avif"',
    '<clientCache'
)

$script:ArquivosObrigatorios = @(
    'index.html',
    'web.config',
    '404.html',
    'robots.txt',
    'sitemap-index.xml',
    'sitemap-0.xml',
    'site.webmanifest',
    'favicon.ico',
    'favicon-96.png',
    'sindico-profissional/index.html',
    'conselheira-profissional/index.html',
    'guias/index.html',
    'guias/quanto-custa-sindico-profissional/index.html',
    'guias/troca-de-gestao-condominial/index.html',
    'sobre/index.html',
    'contato/index.html',
    'privacidade/index.html'
)

$script:AlvosVerificacao = @(
    @{ Caminho = '/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/sindico-profissional/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/conselheira-profissional/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/guias/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/guias/quanto-custa-sindico-profissional/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/guias/troca-de-gestao-condominial/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/sobre/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/contato/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/privacidade/'; Espera = $script:MarcadorSite; Status = 200 },
    @{ Caminho = '/robots.txt'; Espera = 'Sitemap: https://integracondominial.com.br/sitemap-index.xml'; Status = 200 },
    @{ Caminho = '/sitemap-index.xml'; Espera = 'sitemap-0.xml'; Status = 200 },
    @{ Caminho = '/site.webmanifest'; Espera = '"display": "browser"'; Status = 200 },
    @{ Caminho = '/favicon.ico'; Espera = ''; Status = 200 },
    @{ Caminho = '/favicon-96.png'; Espera = ''; Status = 200 },
    # URL inexistente precisa continuar respondendo 404 com a pagina propria.
    @{ Caminho = '/pagina-inexistente/'; Espera = ''; Status = 404 },
    # web.config e dado de servidor: se voltar 200, o IIS passou a expor a
    # configuracao junto com o site.
    @{ Caminho = '/web.config'; Espera = ''; Status = 404 }
)

# Redirecionamentos permanentes esperados em producao (IIS URL Rewrite).
# O destino e sempre o dominio oficial escrito no web.config.
$script:AlvosRedirecionamento = @(
    @{ Url = 'http://integracondominial.com.br/'; Destino = 'https://integracondominial.com.br/' },
    @{ Url = 'https://www.integracondominial.com.br/'; Destino = 'https://integracondominial.com.br/' },
    @{ Url = 'https://integracondominial.com.br/index.html'; Destino = 'https://integracondominial.com.br/' },
    @{ Url = 'https://integracondominial.com.br/sindico-profissional/index.html'; Destino = 'https://integracondominial.com.br/sindico-profissional/' },
    @{ Url = 'https://www.integracondominial.com.br/sobre/?utm_source=google'; Destino = 'https://integracondominial.com.br/sobre/?utm_source=google' }
)

function Get-RaizProjeto {
    return $script:Raiz
}

function Get-PacotePadrao {
    return $script:PacotePadrao
}

function Get-AlvosVerificacao {
    <#
        Devolve os alvos fixos mais um arquivo de cada tipo com hash de /_astro/
        (CSS, JS, WebP e AVIF), que mudam a cada build. Sem os arquivos no
        pacote, os alvos fixos bastam.
    #>

    param([string]$Pacote)

    $alvos = New-Object System.Collections.Generic.List[object]
    foreach ($alvo in $script:AlvosVerificacao) { $alvos.Add($alvo) }

    if ($Pacote) {
        $astro = Join-Path $Pacote '_astro'
        if (Test-Path -LiteralPath $astro -PathType Container) {
            foreach ($extensao in @('*.css', '*.js', '*.webp', '*.avif')) {
                $arquivo = Get-ChildItem -LiteralPath $astro -Filter $extensao -File |
                    Sort-Object Name | Select-Object -First 1
                if ($arquivo) {
                    $alvos.Add(@{ Caminho = "/_astro/$($arquivo.Name)"; Espera = ''; Status = 200 })
                }
            }
        }
    }

    return $alvos.ToArray()
}

function Assert-PacotePublicacao {
    <#
        Prova que o pacote tem o que o IIS precisa encontrar e que o web.config
        declara o modelo estatico. Devolve $false e lista cada ausencia quando o
        pacote nao pode ser publicado. Nenhum envio deve acontecer sobre um
        pacote reprovado.
    #>

    param(
        [Parameter(Mandatory)][string]$Caminho
    )

    if (-not (Test-Path -LiteralPath $Caminho -PathType Container)) {
        Write-Host "   falha pacote nao encontrado: $Caminho" -ForegroundColor Red
        return $false
    }

    $falhas = New-Object System.Collections.Generic.List[string]

    foreach ($rel in $script:ArquivosObrigatorios) {
        if (-not (Test-Path -LiteralPath (Join-Path $Caminho $rel) -PathType Leaf)) {
            $falhas.Add("$rel ausente na raiz do pacote.")
        }
    }

    $astro = Join-Path $Caminho '_astro'
    $temAstro = (Test-Path -LiteralPath $astro -PathType Container) -and
        @(Get-ChildItem -LiteralPath $astro -File -ErrorAction SilentlyContinue).Count -gt 0
    if (-not $temAstro) {
        $falhas.Add('pasta _astro ausente ou vazia no pacote.')
    }

    $webConfig = Join-Path $Caminho 'web.config'
    if (Test-Path -LiteralPath $webConfig -PathType Leaf) {
        $config = Get-Content -LiteralPath $webConfig -Raw -Encoding UTF8
        foreach ($marcador in $script:MarcadoresHospedagem) {
            if (-not $config.Contains($marcador)) {
                $falhas.Add("web.config fora do modelo estatico: ausente $marcador")
            }
        }
    }

    if ($falhas.Count -gt 0) {
        foreach ($item in $falhas) { Write-Host "   falha $item" -ForegroundColor Red }
        return $false
    }

    Write-Host '   ok   arquivos obrigatorios presentes' -ForegroundColor Green
    Write-Host '   ok   modelo estatico: documento padrao, 404, MIME e cache declarados' -ForegroundColor Green
    return $true
}

function Assert-PacoteSemDadosInternos {
    <#
        Roda scripts\verificar-dados-publicos.mjs sobre o pacote: nenhum dado
        de src\config\internal.ts pode aparecer em dist\. Devolve $false quando
        ha achado (ou quando nao e possivel verificar) -- a publicacao deve ser
        interrompida. A saida do verificador identifica apenas categoria e
        arquivo, nunca o valor.
    #>

    param(
        [Parameter(Mandatory)][string]$Caminho
    )

    $node = Get-Command 'node.exe' -ErrorAction SilentlyContinue
    if (-not $node) { $node = Get-Command 'node' -ErrorAction SilentlyContinue }
    if (-not $node) {
        Write-Host '   falha node nao encontrado para verificar dados internos.' -ForegroundColor Red
        return $false
    }

    $verificador = Join-Path $script:Raiz 'scripts\verificar-dados-publicos.mjs'
    if (-not (Test-Path -LiteralPath $verificador -PathType Leaf)) {
        Write-Host '   falha verificador de dados internos ausente.' -ForegroundColor Red
        return $false
    }

    & $node.Source $verificador $Caminho | Out-Host
    return ($LASTEXITCODE -eq 0)
}

function Invoke-Smoke {
    # Privada: confere todos os alvos de uma base e devolve o numero de falhas.
    param(
        [Parameter(Mandatory)][string]$Base,
        [Parameter(Mandatory)][object[]]$Alvos
    )

    $falhas = 0

    foreach ($alvo in $Alvos) {
        $url = $Base.TrimEnd('/') + $alvo.Caminho
        try {
            $status = 0
            $corpo = ''

            try {
                $resposta = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 40
                $corpo = if ($resposta.Content -is [byte[]]) {
                    [System.Text.Encoding]::UTF8.GetString($resposta.Content)
                } else { [string]$resposta.Content }
                $status = [int]$resposta.StatusCode
            }
            catch {
                $respostaErro = $_.Exception.Response
                if ($null -eq $respostaErro) { throw }
                $status = [int]$respostaErro.StatusCode
            }

            if ($status -ne $alvo.Status) { throw "HTTP $status (esperado $($alvo.Status))" }
            if ($alvo.Espera -ne '' -and -not $corpo.Contains($alvo.Espera)) {
                throw "conteudo sem marcador esperado ($($alvo.Espera))"
            }

            Write-Host "   ok   $url  $status" -ForegroundColor Green
        }
        catch {
            $falhas++
            Write-Host "   falha $url  $($_.Exception.Message.Split("`n")[0])" -ForegroundColor Red
        }
    }

    return $falhas
}

function Invoke-VerificacaoPublicacao {
    <#
        Confere a publicacao por HTTP, repetindo as tentativas porque o IIS pode
        recompilar a configuracao logo apos o envio. Devolve $true somente quando
        todos os alvos passam em todas as conferencias.
    #>

    param(
        [Parameter(Mandatory)][string]$UrlBase,
        [object[]]$Alvos,
        [int]$Tentativas = 6,
        [int]$IntervaloSegundos = 5
    )

    if (-not $Alvos) { $Alvos = $script:AlvosVerificacao }

    for ($tentativa = 1; $tentativa -le $Tentativas; $tentativa++) {
        Write-Host "   tentativa $tentativa/$Tentativas em $UrlBase"
        if ((Invoke-Smoke -Base $UrlBase -Alvos $Alvos) -eq 0) { return $true }
        if ($tentativa -lt $Tentativas) { Start-Sleep -Seconds $IntervaloSegundos }
    }

    return $false
}

function Get-RespostaSemSeguir {
    <#
        Faz uma requisicao sem seguir redirecionamentos e devolve status e
        Location. Usado para conferir os 301 do dominio canonico.
        Usa HttpWebRequest porque o Invoke-WebRequest do Windows PowerShell 5.1
        lanca InvalidOperationException em -MaximumRedirection 0 e nao expoe a
        resposta nesse caso.
    #>

    param([Parameter(Mandatory)][string]$Url)

    # O host exige TLS 1.2; o Windows PowerShell 5.1 nao habilita por padrao.
    try {
        [System.Net.ServicePointManager]::SecurityProtocol =
            [System.Net.ServicePointManager]::SecurityProtocol -bor
            [System.Net.SecurityProtocolType]::Tls12
    }
    catch { }

    $requisicao = [System.Net.HttpWebRequest]::Create($Url)
    $requisicao.Method = 'GET'
    $requisicao.AllowAutoRedirect = $false
    $requisicao.Timeout = 40000
    $requisicao.ReadWriteTimeout = 40000
    $requisicao.UserAgent = 'integra-publicacao/1.0'

    try {
        $resposta = $requisicao.GetResponse()
    }
    catch [System.Net.WebException] {
        $resposta = $_.Exception.Response
        if ($null -eq $resposta) { throw }
    }

    try {
        $location = ''
        $cabecalho = $resposta.Headers['Location']
        if ($cabecalho) { $location = [string]$cabecalho }
        return @{ Status = [int]$resposta.StatusCode; Location = $location }
    }
    finally {
        $resposta.Close()
    }
}

function Invoke-VerificacaoRedirecionamentos {
    <#
        Confere os 301 do dominio canonico (HTTP -> HTTPS, www -> sem www,
        /index.html -> URL canonica e URL temporaria -> dominio oficial).
        Devolve $true somente quando todos os destinos conferem.
    #>

    param(
        [string]$UrlTemporaria = '',
        [int]$Tentativas = 6,
        [int]$IntervaloSegundos = 5
    )

    $alvos = New-Object System.Collections.Generic.List[object]
    foreach ($alvo in $script:AlvosRedirecionamento) { $alvos.Add($alvo) }
    if ($UrlTemporaria) {
        $alvos.Add(@{
                Url     = $UrlTemporaria.TrimEnd('/') + '/'
                Destino = 'https://integracondominial.com.br/'
            })
    }

    for ($tentativa = 1; $tentativa -le $Tentativas; $tentativa++) {
        Write-Host "   tentativa $tentativa/$Tentativas de redirecionamentos"
        $falhas = 0

        foreach ($alvo in $alvos) {
            try {
                $resposta = Get-RespostaSemSeguir -Url $alvo.Url
                if ($resposta.Status -ne 301) { throw "HTTP $($resposta.Status) (esperado 301)" }
                if ($resposta.Location -ne $alvo.Destino) {
                    throw "Location '$($resposta.Location)' (esperado '$($alvo.Destino)')"
                }
                Write-Host "   ok   $($alvo.Url)  301 -> $($resposta.Location)" -ForegroundColor Green
            }
            catch {
                $falhas++
                Write-Host "   falha $($alvo.Url)  $($_.Exception.Message.Split("`n")[0])" -ForegroundColor Red
            }
        }

        if ($falhas -eq 0) { return $true }
        if ($tentativa -lt $Tentativas) { Start-Sleep -Seconds $IntervaloSegundos }
    }

    return $false
}

function ConvertTo-RotuloAscii {
    <#
        Remove acentos do rotulo. Os arquivos de secret\ usam rotulos em
        portugues, e o script precisa de chaves em ASCII para nao depender da
        codificacao com que o arquivo foi salvo.
    #>

    param([Parameter(Mandatory)][string]$Texto)

    $decomposto = $Texto.Normalize([Text.NormalizationForm]::FormD)
    $semMarca = -join ($decomposto.ToCharArray() | Where-Object {
            [Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne
            [Globalization.UnicodeCategory]::NonSpacingMark
        })

    return $semMarca
}

function Read-SegredoLocal {
    <#
        Le um arquivo de secret\ no formato `rotulo: valor` ou tabela markdown
        (`| Rotulo | valor |`) e devolve um dicionario rotulo -> valor.
        Nunca imprime o conteudo.
    #>

    param(
        [Parameter(Mandatory)][string]$Caminho
    )

    if (-not (Test-Path -LiteralPath $Caminho -PathType Leaf)) {
        throw "Segredo local nao encontrado em $Caminho."
    }

    $valores = @{}

    foreach ($linha in (Get-Content -LiteralPath $Caminho -Encoding UTF8)) {
        if ($linha -match '^\|') {
            $partes = $linha.Trim('|').Split('|')
            if ($partes.Count -ge 2) {
                $rotulo = ConvertTo-RotuloAscii ($partes[0].Trim().Trim('*').Trim())
                $valor = $partes[1].Trim().Trim('`').Trim()
                if ($rotulo -and $valor -and $rotulo -notmatch '^-+$' -and $valor -notmatch '^-+$') {
                    $valores[$rotulo] = $valor
                }
            }
            continue
        }

        if ($linha -match ':') {
            $partes = $linha -split ':', 2
            $valores[(ConvertTo-RotuloAscii $partes[0].Trim())] = $partes[1].Trim()
        }
    }

    return $valores
}

Export-ModuleMember -Function @(
    'Get-RaizProjeto'
    'Get-PacotePadrao'
    'Get-AlvosVerificacao'
    'Assert-PacotePublicacao'
    'Assert-PacoteSemDadosInternos'
    'Invoke-VerificacaoPublicacao'
    'Get-RespostaSemSeguir'
    'Invoke-VerificacaoRedirecionamentos'
    'Read-SegredoLocal'
)
