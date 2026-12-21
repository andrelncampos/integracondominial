#Requires -Version 5.1
<#
.SYNOPSIS
    Publica o site da Integra Gestao Condominial no SmarterASP.NET pelo Web Deploy.

.DESCRIPTION
    Gera o pacote com `npm run build`, confere o que o IIS precisa encontrar,
    envia com a API Microsoft.Web.Deployment e verifica o resultado por HTTP.
    Nao usa FTP.

    Execute com Windows PowerShell 5.1 (powershell.exe), nao com pwsh: a API do
    Web Deploy V3 instalada na maquina e para o .NET Framework.

.PARAMETER Pacote
    Pasta de um pacote ja gerado (padrao: dist). Sem ele, o script roda o build.

.PARAMETER SomentePacote
    Gera e confere o pacote, sem enviar.

.PARAMETER UsarSegredoLocal
    Le usuario e senha de secret\webdeploy-secret.md em vez de perguntar.
    Permite execucao sem interacao (automacao, diagnostico).

.PARAMETER UrlBase
    URL publica conferida ao final.

.PARAMETER UrlTemporaria
    URL temporaria da hospedagem conferida ao final.

.EXAMPLE
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-webdeploy.ps1 -UsarSegredoLocal

.EXAMPLE
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/publicar-webdeploy.ps1 -SomentePacote

.CODES
    0 publicado e verificado
    2 build ou pacote invalido -- nada foi enviado
    3 envio concluido, verificacao falhou
    4 pre-requisito ausente ou credencial recusada -- nada foi enviado
#>
[CmdletBinding()]
param(
    [string]$Pacote,
    [switch]$SomentePacote,
    [switch]$UsarSegredoLocal,
    [string]$UrlBase = 'https://integracondominial.com.br',
    [string]$UrlTemporaria = 'https://andrelncampos-005-site7.ftempurl.com',
    [string]$ServidorFtp = 'ftp://win8197.site4now.net:21/integra',
    [ValidateRange(1, 30)][int]$TentativasVerificacao = 6,
    [ValidateRange(1, 60)][int]$IntervaloVerificacaoSegundos = 5
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Destino fixo: uma conta, um site. Mudar de site exige editar estas tres linhas.
$SiteIIS = 'andrelncampos-005-site7'
$Servidor = "https://win8197.site4now.net:8172/MsDeploy.axd?site=$SiteIIS"
$Usuario = 'andrelncampos-005'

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

function Read-CredencialWebDeploy {
    <#
        Devolve a credencial do Web Deploy. Com -UsarSegredoLocal ela vem de
        secret\webdeploy-secret.md, que e local e ignorado pelo Git; sem a
        chave, o Windows pergunta apenas a senha.
    #>

    param([string]$Raiz)

    $arquivo = Join-Path $Raiz 'secret\webdeploy-secret.md'

    if ($UsarSegredoLocal) {
        $segredo = Read-SegredoLocal $arquivo
        $usuario = $segredo['Usuario do Web Deploy']
        $senha = $segredo['Senha do Web Deploy']

        if ([string]::IsNullOrWhiteSpace($usuario) -or [string]::IsNullOrWhiteSpace($senha)) {
            throw "O arquivo $arquivo nao tem usuario/senha do Web Deploy."
        }

        Write-Ok 'credencial lida de secret\webdeploy-secret.md'
        $segura = ConvertTo-SecureString $senha -AsPlainText -Force
        return [pscredential]::new($usuario, $segura)
    }

    return Get-Credential -UserName $Usuario -Message 'Senha do Web Deploy'
}

$codigoSaida = 1
$opcoesDestino = $null
$segura = $null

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

    $programFiles = $env:ProgramFiles
    if ([string]::IsNullOrWhiteSpace($programFiles)) { $programFiles = 'C:\Program Files' }
    $dll = Join-Path $programFiles 'IIS\Microsoft Web Deploy V3\Microsoft.Web.Deployment.dll'
    if (-not (Test-Path -LiteralPath $dll -PathType Leaf)) {
        Write-Falha "Biblioteca Web Deploy nao encontrada: $dll"
        exit 4
    }

    Add-Type -Path $dll

    # Pre-requisito: o web.config publica usa o modulo IIS URL Rewrite. A
    # sondagem usa o transporte FTP (unico comprovadamente funcional nesta
    # conta), escreve apenas em uma pasta isolada e remove tudo no final. Sem a
    # compatibilidade comprovada, a publicacao nao continua.
    Write-Etapa 'Conferindo o modulo IIS URL Rewrite'
    try {
        $credencialFtp = Read-CredencialFtp -Raiz $raiz
    }
    catch {
        Write-Falha "Sem credencial FTP nao e possivel sondar o URL Rewrite: $($_.Exception.Message.Split("`n")[0])"
        exit 4
    }

    $probe = Test-ReescritaDisponivel -ServidorFtp $ServidorFtp -UrlBase $UrlBase `
        -Credencial $credencialFtp
    if (-not $probe.Disponivel) {
        Write-Falha "URL Rewrite indisponivel ($($probe.Detalhe)); o web.config definitivo nao foi enviado."
        exit 4
    }
    Write-Ok 'URL Rewrite ativo: redirecionamentos canonicos podem ser publicados'

    # Copia do web.config que esta no ar: e o rollback se a verificacao falhar.
    Write-Etapa 'Guardando o web.config atual'
    $backupConfig = Backup-WebConfigRemoto -ServidorFtp $ServidorFtp -Credencial $credencialFtp `
        -PastaBackup (Join-Path $raiz 'backups')
    if ($backupConfig) {
        Write-Ok "copia local em $(Split-Path -Leaf $backupConfig)"
    }
    else {
        Write-Aviso 'o servidor ainda nao tem web.config; nada a guardar'
    }

    Write-Etapa 'Enviando por Web Deploy'
    Write-Host "   destino $SiteIIS em $Servidor"

    $credencial = Read-CredencialWebDeploy $raiz
    $segura = $credencial.Password
    $senhaTexto = $credencial.GetNetworkCredential().Password

    $opcoesOrigem = New-Object Microsoft.Web.Deployment.DeploymentBaseOptions
    $opcoesDestino = New-Object Microsoft.Web.Deployment.DeploymentBaseOptions
    $opcoesDestino.ComputerName = $Servidor
    $opcoesDestino.UserName = $credencial.UserName
    $opcoesDestino.Password = $senhaTexto
    $opcoesDestino.AuthenticationType = 'Basic'
    $opcoesDestino.IncludeAcls = $false

    # Sem AppPool, Content e Certificate, o pacote escreve arquivos; nao tenta
    # recriar pool nem ACL no servidor, que e o que o host recusa.
    foreach ($opcoes in @($opcoesOrigem, $opcoesDestino)) {
        foreach ($link in $opcoes.LinkExtensions) {
            if ($link.Name -in @('AppPoolExtension', 'ContentExtension', 'CertificateExtension')) {
                $link.Enabled = $false
            }
        }
    }

    # DoNotDelete: a sincronizacao escreve o que esta no pacote e nao apaga
    # arquivo que so existe no servidor (backup, log, artefato da hospedagem).
    $opcoesSync = New-Object Microsoft.Web.Deployment.DeploymentSyncOptions
    $opcoesSync.DoNotDelete = $true

    # AppOffline tira o site do ar durante o envio: evita servir bundle misto.
    $regraOffline = $null
    $regras = [Microsoft.Web.Deployment.DeploymentSyncOptions]::GetAvailableRules()
    if (-not $regras.TryGetValue('AppOffline', [ref]$regraOffline)) {
        Write-Falha 'Regra AppOffline indisponivel no Web Deploy instalado.'
        exit 4
    }
    $opcoesSync.Rules.Add($regraOffline)

    $origem = [Microsoft.Web.Deployment.DeploymentManager]::CreateObject('contentPath', $Pacote, $opcoesOrigem)
    $resumo = $origem.SyncTo('contentPath', $SiteIIS, $opcoesDestino, $opcoesSync)

    Write-Ok "pacote sincronizado com $SiteIIS"
    Write-Host "   alteracoes $($resumo.TotalChanges) (novos $($resumo.ObjectsAdded), atualizados $($resumo.ObjectsUpdated), removidos $($resumo.ObjectsDeleted))"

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
                Restore-WebConfigRemoto -ServidorFtp $ServidorFtp -Credencial $credencialFtp `
                    -ArquivoLocal $backupConfig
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
    if ($null -ne $opcoesDestino -and -not [string]::IsNullOrEmpty($opcoesDestino.Password)) {
        $mensagem = $mensagem.Replace($opcoesDestino.Password, '[OCULTO]')
    }
    Write-Falha $mensagem

    # Recusa de credencial nao e "enviado, verificacao falhou": nada saiu do
    # pacote e o site continua intacto. Codigo 4 separa esse caso de uma falha
    # no meio do envio, que exige conferir o estado do site antes de repetir.
    if ($mensagem -match '401|UNAUTHORIZED') {
        Write-Falha 'O host recusou a credencial de publicacao; nada foi enviado.'
        Write-Host '   Confira em VS Webdeploy (painel) o usuario e a senha deste site:' -ForegroundColor Yellow
        Write-Host '   o export de configuracao XML do painel nao inclui a senha (userPWD vazio).' -ForegroundColor Yellow
        $codigoSaida = 4
    }
    else {
        Write-Falha 'O envio falhou; verifique o estado do site antes de repetir.'
        $codigoSaida = 3
    }
}
finally {
    if ($null -ne $opcoesDestino) { $opcoesDestino.Password = '' }
    if ($null -ne $segura) { $segura.Dispose() }
    Pop-Location
}

exit $codigoSaida
