$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
docker compose stop
if ($LASTEXITCODE -ne 0) { throw "Could not stop the PostgreSQL container." }
Write-Host "PostgreSQL stopped. Database volume and records were preserved."
