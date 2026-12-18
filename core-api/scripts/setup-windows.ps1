$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) { throw "$Name is required. Install it, reopen PowerShell, and run this script again." }
}
Require-Command "node"
Require-Command "npm"
Require-Command "docker"

$nodeMajor = [int]((node -p "process.versions.node.split('.')[0]") -replace '[^0-9]','')
if ($nodeMajor -lt 20) { throw "Node.js 20 or later is required." }
$dockerReady = docker info 2>$null
if ($LASTEXITCODE -ne 0) { throw "Docker Desktop is installed but its engine is not running. Start Docker Desktop and retry." }

if (-not (Test-Path ".env")) {
  function New-Secret([int]$Bytes = 32) {
    $buffer = New-Object byte[] $Bytes
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($buffer)
    $rng.Dispose()
    return (([BitConverter]::ToString($buffer).Replace("-", "").ToLowerInvariant()))
  }
  $db = New-Secret
  $jwt = New-Secret
  $bootstrap = New-Secret
  $envText = @"
NODE_ENV=development
PORT=8787
POSTGRES_PASSWORD=$db
DATABASE_URL=postgresql://kitaxis:$db@127.0.0.1:5432/kitaxis_core
JWT_SECRET=$jwt
JWT_EXPIRES_IN=8h
BOOTSTRAP_TOKEN=$bootstrap
CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
"@
  [System.IO.File]::WriteAllText((Join-Path $Root ".env"), $envText, [System.Text.UTF8Encoding]::new($false))
  Write-Host "Created private .env with random local secrets. Keep it out of Git and backups shared with others." -ForegroundColor Green
} else {
  Write-Host "Existing .env found; leaving all existing secrets unchanged."
}

npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
docker compose up -d
if ($LASTEXITCODE -ne 0) { throw "PostgreSQL container could not be started." }

Write-Host "Waiting for PostgreSQL..."
$ready = $false
for ($i=0; $i -lt 30; $i++) {
  docker compose exec -T postgres pg_isready -U kitaxis -d kitaxis_core *> $null
  if ($LASTEXITCODE -eq 0) { $ready = $true; break }
  Start-Sleep -Seconds 2
}
if (-not $ready) { throw "PostgreSQL did not become ready. Check Docker Desktop and run: docker compose logs postgres" }

Get-Content (Join-Path $Root "db/schema.sql") | docker compose exec -T postgres psql -U kitaxis -d kitaxis_core -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw "Database schema initialization failed." }

Write-Host ""
Write-Host "KIT AXIS Core local prerequisites are ready." -ForegroundColor Green
Write-Host "Next: run .\start-windows.ps1, then create the first CEO account using .\bootstrap-windows.ps1."
