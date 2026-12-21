# Transporte FTP/FTPS e sondagens de pre-requisito da publicacao.
#
# Usado pelos dois mecanismos de implantacao (FTPS e Web Deploy): ambos precisam
# provar que o modulo IIS URL Rewrite existe antes de substituir o web.config em
# producao, guardar a configuracao anterior e conseguir restaura-la. O FTP e o
# transporte comprovadamente funcional nesta conta; a sondagem escreve apenas em
# uma pasta isolada e remove tudo no final (inclusive em caso de erro).
#
# Texto em ASCII: o Windows PowerShell 5.1 le .ps1 sem BOM como ANSI.

Set-StrictMode -Version Latest

# Import sem -Force: o modulo comum e carregado uma unica vez pelo script
# chamador; recarrega-lo aqui invalidaria os comandos ja importados la.
Import-Module (Join-Path $PSScriptRoot 'publicacao-comum.psm1')

$script:PastaSondagem = '__integra-probe'

function Invoke-Ftp {
    <#
        Executa uma operacao FTP/FTPS e devolve o codigo de status. Envia o
        conteudo quando informado.
    #>

    param(
        [Parameter(Mandatory)][string]$Url,
        [Parameter(Mandatory)][string]$Metodo,
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [switch]$SemTls,
        [byte[]]$Conteudo
    )

    $req = [System.Net.FtpWebRequest]::Create($Url)
    $req.Method = $Metodo
    $req.Credentials = $Credencial
    $req.UsePassive = $true
    $req.UseBinary = $true
    $req.KeepAlive = $true
    $req.Timeout = 60000
    $req.ReadWriteTimeout = 60000
    $req.EnableSsl = -not $SemTls

    if ($null -ne $Conteudo) {
        $req.ContentLength = $Conteudo.Length
        $fluxo = $req.GetRequestStream()
        try { $fluxo.Write($Conteudo, 0, $Conteudo.Length) } finally { $fluxo.Close() }
    }

    $resposta = $req.GetResponse()
    try { return $resposta.StatusCode } finally { $resposta.Close() }
}

function Get-FtpStatusCode {
    <#
        Extrai o status FTP de uma excecao do PowerShell: a falha do metodo
        .NET vem embrulhada em MethodInvocationException e o WebException fica
        na cadeia de InnerException. Devolve 0 quando nao ha status.
    #>

    param([Parameter(Mandatory)]$Erro)

    $ex = $Erro.Exception
    while ($null -ne $ex -and $ex -isnot [System.Net.WebException]) {
        $ex = $ex.InnerException
    }
    if ($ex -is [System.Net.WebException] -and $null -ne $ex.Response) {
        try { return [int]$ex.Response.StatusCode } catch { return 0 }
    }
    return 0
}

function Invoke-FtpComRetry {
    <#
        Repete a operacao FTP um numero limitado de vezes em falha transitoria.
        Credencial recusada (530) e diretorio existente (550) nao melhoram com
        repeticao e sobem imediatamente.
    #>

    param(
        [Parameter(Mandatory)][string]$Url,
        [Parameter(Mandatory)][string]$Metodo,
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [switch]$SemTls,
        [byte[]]$Conteudo,
        [ValidateRange(1, 5)][int]$Tentativas = 3
    )

    for ($tentativa = 1; $tentativa -le $Tentativas; $tentativa++) {
        try {
            return Invoke-Ftp -Url $Url -Metodo $Metodo -Credencial $Credencial -SemTls:$SemTls -Conteudo $Conteudo
        }
        catch {
            $codigo = Get-FtpStatusCode $_
            if ($codigo -eq 530 -or $codigo -eq 550 -or $tentativa -eq $Tentativas) { throw }
            Start-Sleep -Seconds $tentativa
        }
    }
}

function New-RemoteDirectory {
    <#
        Cria o diretorio remoto (e os pais) quando ainda nao existe. O servidor
        responde 550 quando o diretorio ja existe; nesse caso segue adiante e o
        envio do arquivo revela um problema real de permissao.
    #>

    param(
        [Parameter(Mandatory)][string]$BaseUrl,
        [string]$Relativo = '',
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [System.Collections.Generic.HashSet[string]]$Criados,
        [switch]$SemTls
    )

    if ([string]::IsNullOrEmpty($Relativo)) { return }

    $caminho = ''
    foreach ($parte in $Relativo.Split('/')) {
        if ([string]::IsNullOrEmpty($parte)) { continue }
        $caminho = if ($caminho) { "$caminho/$parte" } else { $parte }
        if ($Criados.Contains($caminho)) { continue }

        $url = $BaseUrl.TrimEnd('/') + '/' + $caminho + '/'
        try {
            [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::MakeDirectory) `
                -Credencial $Credencial -SemTls:$SemTls)
        }
        catch {
            if ((Get-FtpStatusCode $_) -ne 550) { throw }
        }
        [void]$Criados.Add($caminho)
    }
}

function Read-CredencialFtp {
    <#
        Le usuario e senha do FTP de secret\ftp-secret.md. Lanca excecao com
        mensagem clara quando o arquivo ou os campos faltam. Nunca imprime a
        senha.
    #>

    param([Parameter(Mandatory)][string]$Raiz)

    $arquivo = Join-Path $Raiz 'secret\ftp-secret.md'
    $segredo = Read-SegredoLocal $arquivo
    $usuario = $segredo['usuario']
    $senha = $segredo['senha']
    if ([string]::IsNullOrWhiteSpace($usuario) -or [string]::IsNullOrWhiteSpace($senha)) {
        throw "O arquivo $arquivo nao tem usuario/senha do FTP."
    }

    return New-Object System.Net.NetworkCredential($usuario, $senha)
}

function Test-ReescritaDisponivel {
    <#
        Confere se o modulo IIS URL Rewrite esta ativo ANTES de enviar o
        web.config definitivo. Envia uma pasta de teste com regra propria: se o
        modulo faltar, apenas essa pasta responde 500.19 e o site continua no
        ar. Remove os arquivos de teste no final, inclusive em caso de erro.
    #>

    param(
        [Parameter(Mandatory)][string]$ServidorFtp,
        [Parameter(Mandatory)][string]$UrlBase,
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [switch]$SemTls
    )

    $pasta = $script:PastaSondagem
    $config = @'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Probe" stopProcessing="true">
          <match url="^probe$" />
          <action type="Redirect" url="https://integracondominial.com.br/" redirectType="Permanent" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
'@

    $arquivos = @(
        @{ Nome = 'web.config'; Conteudo = [System.Text.Encoding]::UTF8.GetBytes($config) },
        @{ Nome = 'index.html'; Conteudo = [System.Text.Encoding]::UTF8.GetBytes('probe') }
    )

    $disponivel = $false
    $detalhe = ''

    try {
        $criados = New-Object 'System.Collections.Generic.HashSet[string]'
        New-RemoteDirectory -BaseUrl $ServidorFtp -Relativo $pasta -Credencial $Credencial -Criados $criados -SemTls:$SemTls

        foreach ($arquivo in $arquivos) {
            $url = $ServidorFtp.TrimEnd('/') + '/' + $pasta + '/' + $arquivo.Nome
            [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::UploadFile) `
                -Credencial $Credencial -Conteudo $arquivo.Conteudo -SemTls:$SemTls)
        }

        $resposta = Get-RespostaSemSeguir -Url ($UrlBase.TrimEnd('/') + '/' + $pasta + '/probe')
        $detalhe = "HTTP $($resposta.Status)"
        if ($resposta.Status -eq 301 -and $resposta.Location -eq 'https://integracondominial.com.br/') {
            $disponivel = $true
        }
    }
    catch {
        $detalhe = $_.Exception.Message.Split("`n")[0]
    }
    finally {
        foreach ($arquivo in $arquivos) {
            try {
                $url = $ServidorFtp.TrimEnd('/') + '/' + $pasta + '/' + $arquivo.Nome
                [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::DeleteFile) `
                    -Credencial $Credencial -SemTls:$SemTls)
            }
            catch { }
        }
        try {
            $url = $ServidorFtp.TrimEnd('/') + '/' + $pasta + '/'
            [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::RemoveDirectory) `
                -Credencial $Credencial -SemTls:$SemTls)
        }
        catch { }
    }

    return @{ Disponivel = $disponivel; Detalhe = $detalhe }
}

function Backup-WebConfigRemoto {
    <#
        Baixa o web.config atual do servidor para uma copia local com data.
        Devolve o caminho do arquivo ou $null quando o servidor ainda nao tem
        web.config (resposta 550).
    #>

    param(
        [Parameter(Mandatory)][string]$ServidorFtp,
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [Parameter(Mandatory)][string]$PastaBackup,
        [switch]$SemTls
    )

    $url = $ServidorFtp.TrimEnd('/') + '/web.config'
    $req = [System.Net.FtpWebRequest]::Create($url)
    $req.Method = [System.Net.WebRequestMethods+Ftp]::DownloadFile
    $req.Credentials = $Credencial
    $req.UsePassive = $true
    $req.UseBinary = $true
    $req.Timeout = 60000
    $req.ReadWriteTimeout = 60000
    $req.EnableSsl = -not $SemTls

    try {
        $resposta = $req.GetResponse()
    }
    catch {
        if ((Get-FtpStatusCode $_) -eq 550) { return $null }
        throw
    }

    try {
        if (-not (Test-Path -LiteralPath $PastaBackup -PathType Container)) {
            New-Item -ItemType Directory -Path $PastaBackup -Force | Out-Null
        }
        $destino = Join-Path $PastaBackup ('web.config.' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.bak')
        $origem = $resposta.GetResponseStream()
        $saida = [System.IO.File]::Create($destino)
        try { $origem.CopyTo($saida) } finally { $saida.Close(); $origem.Close() }
        return $destino
    }
    finally {
        $resposta.Close()
    }
}

function Restore-WebConfigRemoto {
    <#
        Reenvia uma copia local do web.config para o servidor. Usado no rollback
        quando a verificacao pos-envio falha.
    #>

    param(
        [Parameter(Mandatory)][string]$ServidorFtp,
        [Parameter(Mandatory)][System.Net.NetworkCredential]$Credencial,
        [Parameter(Mandatory)][string]$ArquivoLocal,
        [switch]$SemTls
    )

    if (-not (Test-Path -LiteralPath $ArquivoLocal -PathType Leaf)) {
        throw "Backup do web.config nao encontrado em $ArquivoLocal."
    }

    $bytes = [System.IO.File]::ReadAllBytes($ArquivoLocal)
    $url = $ServidorFtp.TrimEnd('/') + '/web.config'
    [void](Invoke-FtpComRetry -Url $url -Metodo ([System.Net.WebRequestMethods+Ftp]::UploadFile) `
        -Credencial $Credencial -Conteudo $bytes -SemTls:$SemTls)
}

Export-ModuleMember -Function @(
    'Invoke-Ftp'
    'Get-FtpStatusCode'
    'Invoke-FtpComRetry'
    'New-RemoteDirectory'
    'Read-CredencialFtp'
    'Test-ReescritaDisponivel'
    'Backup-WebConfigRemoto'
    'Restore-WebConfigRemoto'
)
