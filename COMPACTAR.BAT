@echo off
setlocal
cd /d "%~dp0"

set "ZIP=COMPACTADO-INTEGRA.ZIP"

rem -- Localiza o 7-Zip
set "SZ=C:\Program Files\7-Zip\7z.exe"
if not exist "%SZ%" set "SZ=C:\Program Files (x86)\7-Zip\7z.exe"
if not exist "%SZ%" set "SZ=7z.exe"

"%SZ%" >nul 2>&1
if errorlevel 9009 (
  echo ERRO: 7-Zip nao encontrado. Instale em "C:\Program Files\7-Zip" ou adicione o 7z.exe ao PATH.
  exit /b 1
)

rem -- Apaga o compactado anterior e cria um novo do zero
echo == Removendo compactado anterior
if exist "%ZIP%" del /f /q "%ZIP%"
if exist "%ZIP%" (
  echo ERRO: nao foi possivel remover "%ZIP%". Feche o arquivo e tente novamente.
  exit /b 1
)

echo == Compactando o projeto
rem Exclui: controle de versao, runtime local, segredos, dependencias e
rem artefatos de build/teste, binarios/executaveis e logs.
"%SZ%" a -tzip "%ZIP%" "." ^
  -mx=9 -mcu=on ^
  -xr!.git ^
  -xr!.dscode ^
  -xr!.astro ^
  -xr!.lighthouseci ^
  -xr!node_modules ^
  -xr!dist ^
  -xr!secret ^
  -xr!test-results ^
  -xr!playwright-report ^
  -xr!blob-report ^
  -xr!coverage ^
  -x!.env ^
  -x!.env.* ^
  -xr!*.exe ^
  -xr!*.dll ^
  -xr!*.msi ^
  -xr!*.pdb ^
  -xr!*.node ^
  -xr!*.so ^
  -xr!*.bin ^
  -xr!*.zip ^
  -xr!*.log ^
  -xr!Thumbs.db ^
  -xr!.DS_Store
if errorlevel 1 goto :falha

rem -- .env.example e modelo publico, deve ir no pacote
if exist ".env.example" (
  "%SZ%" a -tzip "%ZIP%" ".env.example" -mx=9 >nul
  if errorlevel 1 goto :falha
)

for %%A in ("%ZIP%") do echo == OK: %%~nxA - %%~zA bytes
exit /b 0

:falha
echo ERRO: falha ao gerar "%ZIP%".
exit /b 1
