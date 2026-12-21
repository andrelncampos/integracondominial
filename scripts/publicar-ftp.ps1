#Requires -Version 5.1
<#
.SYNOPSIS
    Publica o site da Integra Gestao Condominial no SmarterASP.NET por FTP sobre TLS.

.DESCRIPTION
    Alternativa independente ao Web Deploy. Gera o pacote com `npm run build`,
    confere o que o IIS precisa encontrar, envia os arquivos de dist/ para o
    diretorio do site por FTPS (TLS explicito, modo passivo) e verifica o
    resultado por HTTP. Nao apaga arquivos que so existem no servidor.

    Execute com Windows PowerShell 5.1 (powershell.exe), nao com pwsh.

.PARAMETER Pacote
    Pasta de um pacote ja gerado (padrao: dist). Sem ele, o script roda o build.

.PARAMETER SomentePacote
    Gera e confere o pacote, sem enviar.

.PARAMETER UrlBase
    URL publica conferida ao final.

.PARAMETER UrlTemporaria
    URL temporaria da hospedagem conferida ao final.

.PARAMETER ServidorFtp
    Diretorio remoto do site (perfil FTP do painel).

.PARAMETER SemTls
    Usa FTP sem criptografia. Padrao: FTPS (TLS explicito).

.EXAMPLE
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-ftp.ps1

.EXAMPLE
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-ftp.ps1 -SomentePacote

.CODES
    0 publicado e verificado
    2 build ou pacote invalido -- nada foi enviado
    3 envio concluido, verificacao falhou (ou envio interrompido)
    4 pre-requisito ausente ou credencial recusada -- nada foi enviado
#>
[CmdletBinding()]
param(
    [string]$Pacote,
    [switch]$SomentePacote,
    [string]$UrlBase = 'https://integracondominial.com.br',
    [string]$UrlTemporaria = 'https://andrelncampos-005-site7.ftempurl.com',
    [string]$ServidorFtp = 'ftp://win8197.site4now.net:21/integra',
    [switch]$SemTls,
    [ValidateRange(1, 30)][int]$TentativasVerificacao = 6,
    [ValidateRange(1, 60)][int]$IntervaloVerificacaoSegundos = 5
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Write-Etapa([string]$Texto) {
    Write-Host ''
    Write-Host "== $Texto" -ForegroundColor Cyan
}

function Write-Ok([string]$Texto) { Write-Host "   ok   $Texto" -ForegroundColor Green }
function Write-Aviso([string]$Texto) { Write-Host "   aviso $Texto" -ForegroundColor Yellow }
function Write-Falha([string]$Texto) { Write-Host "   falha $Texto" -ForegroundColor Red }

function New-PacotePublicacao {
    <#
        Roda `npm run build` e devolve a pasta do pacote. Lanca excecao quando o
        npm ou o build falham: o chamador traduz em codigo de saida.
    #>

    $npm = Get-Command 'npm.cmd' -ErrorAction SilentlyContinue
    if (-not $npm) { $npm = Get-Command 'npm' -ErrorAction SilentlyContinue }
    if (-not $npm) { throw 'npm nao encontrado no PATH.' }

    & $npm.Source run build | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "npm run build falhou com codigo $LASTEXITCODE." }

    return Get-PacotePadrao
}

# As funcoes de transporte FTP/FTPS, a sondagem do modulo URL Rewrite e o
# backup/rollback do web.config vivem em scripts/publicacao-ftp.psm1, para
# serem compartilhadas com o publicar-webdeploy.ps1.

$codigoSaida = 1
$senhaFtp = $null

Import-Module (Join-Path $PSScriptRoot 'publicacao-comum.psm1') -Force
Import-Module (Join-Path $PSScriptRoot 'publicacao-ftp.psm1') -Force
$raiz = Get-RaizProjeto

Push-Location $raiz
try {
    if ($PSVersionTable.PSEdition -ne 'Desktop') {
        Write-Falha 'Execute com powershell.exe (Windows PowerShell 5.1), nao com pwsh.'
        exit 4
    }

    if (-not $Pacote) {
        Write-Etapa 'Gerando o pacote (npm run build)'
        try {
            $Pacote = New-PacotePublicacao
        }
        catch {
            Write-Falha $_.Exception.GetBaseException().Message
            exit 2
        }
    }
    else {
        $Pacote = (Resolve-Path -LiteralPath $Pacote).Path
    }

    Write-Etapa 'Conferindo o pacote'
    if (-not (Assert-PacotePublicacao $Pacote)) {
        Write-Falha 'Pacote invalido; nada foi enviado.'
        exit 2
    }

    Write-Etapa 'Conferindo dados internos no pacote'
    if (-not (Assert-PacoteSemDadosInternos $Pacote)) {
        Write-Falha 'Dado interno encontrado no pacote; nada foi enviado.'
        exit 2
    }

    if ($SomentePacote) {
        Write-Etapa 'Somente pacote: nada foi enviado'
        exit 0
    }

    Write-Etapa 'Enviando por FTP sobre TLS'
    Write-Host "   destino $ServidorFtp"

    $credencial = Read-CredencialFtp -Raiz $raiz
    $senhaFtp = $credencial.Password
    Write-Ok 'credencial lida de secret\ftp-secret.md'

    # O web.config publica depende do modulo IIS URL Rewrite. A sondagem usa
    # uma pasta de teste: se o modulo faltar, apenas ela falha e o site fica
    # intacto.
    Write-Etapa 'Conferindo o modulo IIS URL Rewrite'
    $probe = Test-ReescritaDisponivel -ServidorFtp $ServidorFtp -UrlBase $UrlBase `
        -Credencial $credencial -SemTls:$SemTls
    if (-not $probe.Disponivel) {
        Write-Falha "URL Rewrite indisponivel ($($probe.Detalhe)); o web.config definitivo nao foi enviado."
        Write-Host '   Remova o bloco <rewrite> de public/web.config e republique (ver docs/DEPLOYMENT.md).' -ForegroundColor Yellow
        exit 4
    }
    Write-Ok 'URL Rewrite ativo: redirecionamentos canonicos podem ser publicados'

    # Copia do web.config que esta no ar: e o rollback se a verificacao falhar.
    Write-Etapa 'Guardando o web.config atual'
    $backupConfig = Backup-WebConfigRemoto -ServidorFtp $ServidorFtp -Credencial $credencial `
        -PastaBackup (Join-Path $raiz 'backups') -SemTls:$SemTls
    if ($backupConfig) {
        Write-Ok "copia local em $(Split-Path -Leaf $backupConfig)"
    }
    else {
        Write-Aviso 'o servidor ainda nao tem web.config; nada a guardar'
    }

    $arquivos = @(Get-ChildItem -LiteralPath $Pacote -Recurse -File | ForEach-Object {
            $rel = $_.FullName.Substring($Pacote.Length + 1).Replace('\', '/')
            $ordem = if ($rel -like '_astro/*') { 0 } elseif ($rel -like '*.html') { 2 } else { 1 }
            [pscustomobject]@{ Rel = $rel; Full = $_.FullName; Ordem = $ordem }
        })

    # Assets com hash primeiro, HTML por ultimo: uma pagina nova nunca aponta
    # para arquivo que ainda nao subiu.
    $ordenados = @($arquivos | Sort-Object Ordem, Rel)
    $total = $ordenados.Count
    $criados = New-Object 'System.Collections.Generic.HashSet[string]'
    $enviados = 0

    foreach ($item in $ordenados) {
        $dir = [System.IO.Path]::GetDirectoryName($item.Rel)
        if ($dir) { $dir = $dir.Replace('\', '/') }
        New-RemoteDirectory -BaseUrl $ServidorFtp -Relativo $dir -Credencial $credencial -Criados $criados -SemTls:$SemTls

        $url = $ServidorFtp.TrimEnd('/') + '/' + $item.Rel
        $bytes = [System.IO.File]::ReadAllBytes($item.Full)
        [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::UploadFile) `
            -Credencial $credencial -Conteudo $bytes -SemTls:$SemTls)
        $enviados++

        if ($enviados % 10 -eq 0 -or $enviados -eq $total) {
            Write-Host "   enviados $enviados/$total"
        }
    }

    Write-Ok "pacote enviado para $ServidorFtp ($enviados arquivos)"

    $alvos = Get-AlvosVerificacao -Pacote $Pacote

    Write-Etapa "Verificando $UrlBase"
    $okBase = Invoke-VerificacaoPublicacao -UrlBase $UrlBase -Alvos $alvos `
        -Tentativas $TentativasVerificacao -IntervaloSegundos $IntervaloVerificacaoSegundos

    # A URL temporaria passa a redirecionar para o dominio oficial: em vez de
    # conferir conteudo nela, confere-se o 301 (junto com os demais
    # redirecionamentos canonicos).
    Write-Etapa 'Verificando redirecionamentos canonicos'
    $okRedirecionamentos = Invoke-VerificacaoRedirecionamentos -UrlTemporaria $UrlTemporaria `
        -Tentativas $TentativasVerificacao -IntervaloSegundos $IntervaloVerificacaoSegundos

    if ($okBase -and $okRedirecionamentos) {
        $codigoSaida = 0
    }
    else {
        Write-Aviso 'Envio concluido, verificacao falhou: o site pode estar na versao anterior.'
        if ($backupConfig) {
            Write-Etapa 'Restaurando o web.config anterior (rollback)'
            try {
                Restore-WebConfigRemoto -ServidorFtp $ServidorFtp -Credencial $credencial `
                    -ArquivoLocal $backupConfig -SemTls:$SemTls
                Write-Ok 'web.config anterior restaurado'
            }
            catch {
                Write-Falha "Rollback do web.config falhou: $($_.Exception.Message.Split("`n")[0])"
                Write-Host '   Restaure manualmente a copia em backups/ (ver docs/DEPLOYMENT.md).' -ForegroundColor Yellow
            }
        }
        $codigoSaida = 3
    }
}
catch {
    $mensagem = $_.Exception.GetBaseException().Message
    if (-not [string]::IsNullOrEmpty($senhaFtp)) {
        $mensagem = $mensagem.Replace($senhaFtp, '[OCULTO]')
    }
    Write-Falha $mensagem

    # Recusa de credencial nao e "enviado, verificacao falhou": nada saiu do
    # pacote e o site continua intacto.
    if ($mensagem -match '530|not logged in|login incorrect|authentication') {
        Write-Falha 'O host recusou a credencial FTP; nada foi enviado.'
        Write-Host '   Confira usuario e senha do FTP no painel da SmarterASP.' -ForegroundColor Yellow
        $codigoSaida = 4
    }
    else {
        Write-Falha 'O envio falhou; verifique o estado do site antes de repetir.'
        $codigoSaida = 3
    }
}
finally {
    Pop-Location
}

exit $codigoSaida
