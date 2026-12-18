$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
if (-not (Test-Path ".env")) { throw "Missing .env. Run .\scripts\setup-windows.ps1 first." }
if (-not (Test-Path "node_modules")) { throw "Dependencies are missing. Run .\scripts\setup-windows.ps1 first." }
docker compose up -d
if ($LASTEXITCODE -ne 0) { throw "Could not start local PostgreSQL." }
Write-Host "Starting KIT AXIS Core API at http://127.0.0.1:8787 (Ctrl+C to stop API)..."
npm start
