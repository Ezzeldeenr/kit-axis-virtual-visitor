$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
if (-not (Test-Path ".env")) { throw "Missing .env. Run .\scripts\setup-windows.ps1 first." }
$envLines = Get-Content ".env"
$tokenLine = $envLines | Where-Object { $_ -match '^BOOTSTRAP_TOKEN=' } | Select-Object -First 1
if (-not $tokenLine) { throw "BOOTSTRAP_TOKEN was not found in .env." }
$token = $tokenLine.Substring("BOOTSTRAP_TOKEN=".Length)
$name = Read-Host "CEO full name"
$email = Read-Host "CEO email"
$secure = Read-Host "Create a strong CEO password (12+ characters)" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try { $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
if ($password.Length -lt 12) { throw "Password must be at least 12 characters." }
$payload = @{ bootstrapToken=$token; fullName=$name; email=$email; password=$password } | ConvertTo-Json
try {
  $result = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8787/api/auth/bootstrap" -ContentType "application/json" -Body $payload
  Write-Host "CEO account created. Sign in through the internal application when its login screen is connected." -ForegroundColor Green
  Write-Host "For security, remove or rotate BOOTSTRAP_TOKEN in .env after initial setup, then restart the API."
  $result.user | ConvertTo-Json -Depth 4
} catch {
  throw "CEO bootstrap failed. Confirm the API is running and that no initial user already exists. $($_.Exception.Message)"
} finally {
  $password = $null
  $payload = $null
}
