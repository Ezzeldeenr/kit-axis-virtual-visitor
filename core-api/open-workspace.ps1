$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
if (-not (Test-Path ".env")) { throw "Run .\scripts\setup-windows.ps1 first." }
if (-not (Get-Command python -ErrorAction SilentlyContinue)) { throw "Python 3 is required to host the internal HTML workspace locally. Install Python and retry." }
$api = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 8787 -State Listen -ErrorAction SilentlyContinue
if (-not $api) { Start-Process powershell -ArgumentList "-NoExit","-ExecutionPolicy","Bypass","-File",(Join-Path $Root "start-windows.ps1") }
$web = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort 5500 -State Listen -ErrorAction SilentlyContinue
if (-not $web) { Start-Process powershell -ArgumentList "-NoExit","-Command","Set-Location '$((Split-Path -Parent $Root))'; python -m http.server 5500 --bind 127.0.0.1" }
Start-Sleep -Seconds 3
Start-Process "http://127.0.0.1:5500/employees.html"
Write-Host "Internal employee workspace opened. API and web server are bound to localhost only."
