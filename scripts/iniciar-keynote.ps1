# Serve o build (dist/) localmente e abre a keynote no navegador.
# Não instala nada e não acessa a internet.
#
#   .\iniciar-keynote.cmd                 # porta 4180 (ou a próxima livre), com movimento
#   .\iniciar-keynote.cmd -SemMovimento   # modo estático
#   .\iniciar-keynote.cmd -SemFotos       # Validação sem fotografias (composição textual)
#   .\iniciar-keynote.cmd -Verificar      # só testa se sobe e responde, depois encerra
param(
  [int]$Porta = 4180,
  [switch]$SemMovimento,
  [switch]$SemFotos,
  [switch]$Verificar
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
Set-Location $raiz

if (-not (Test-Path 'dist/index.html')) {
  Write-Host 'dist/ nao encontrado. Rode antes: npm run build' -ForegroundColor Red
  exit 1
}
if (-not (Test-Path 'node_modules/vite/bin/vite.js')) {
  Write-Host 'node_modules ausente. Rode antes (com internet): npm install' -ForegroundColor Red
  exit 1
}

# Porta previsível; se ocupada, tenta as 5 seguintes.
$livre = $null
foreach ($p in $Porta..($Porta + 5)) {
  if (-not (Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue)) { $livre = $p; break }
}
if (-not $livre) { Write-Host "Portas $Porta a $($Porta + 5) ocupadas." -ForegroundColor Red; exit 1 }

$movimento = if ($SemMovimento) { 'off' } else { 'on' }
$url = "http://127.0.0.1:$livre/?motion=$movimento"
if ($SemFotos) { $url = "$url&fotos=off" }

$srv = Start-Process -FilePath 'node' -ArgumentList @('node_modules/vite/bin/vite.js', 'preview', '--port', "$livre", '--strictPort') -PassThru -NoNewWindow

$ok = $false
for ($i = 0; $i -lt 60; $i++) {
  try { Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 1 | Out-Null; $ok = $true; break } catch { Start-Sleep -Milliseconds 250 }
}
if (-not $ok) {
  Write-Host 'Servidor nao respondeu.' -ForegroundColor Red
  Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue
  exit 1
}

if ($Verificar) {
  Write-Host "OK: keynote respondeu em $url" -ForegroundColor Green
  Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue
  exit 0
}

Start-Process $url
Write-Host ''
Write-Host "Keynote em $url" -ForegroundColor Green
Write-Host 'F = tela cheia · -> / PageDown = avancar · <- / PageUp = voltar · B = tela preta'
Write-Host 'Feche esta janela (ou Ctrl+C) para encerrar o servidor.'
Wait-Process -Id $srv.Id
