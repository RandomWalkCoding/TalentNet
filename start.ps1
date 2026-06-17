$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$python = "C:\Users\HUAWEI\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"

if (-not (Test-Path $python)) {
  $python = "python"
}

function Test-PortInUse {
  param([int]$Port)
  $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
  return $null -ne $connection
}

if (Test-PortInUse 8000) {
  throw "Port 8000 is already in use. Stop the existing backend process first."
}

if (Test-PortInUse 3000) {
  throw "Port 3000 is already in use. Stop the existing frontend process first."
}

if (-not (Test-Path "$root\frontend\node_modules")) {
  throw "Frontend dependencies are not installed. Run npm.cmd install inside frontend before starting the demo."
}

if (-not (Test-Path "$root\frontend\.next")) {
  Write-Host "Building frontend for stable CSS assets..."
  Push-Location "$root\frontend"
  npm.cmd run build
  Pop-Location
}

Write-Host "Resetting demo seed data..."
Push-Location "$root\backend"
& $python -m scripts.reset_seed
Pop-Location

Write-Host "Starting backend on http://127.0.0.1:8000"
$backend = Start-Process -FilePath $python -ArgumentList "-m","uvicorn","app.main:app","--host","127.0.0.1","--port","8000" -WorkingDirectory "$root\backend" -PassThru -WindowStyle Hidden

Write-Host "Starting frontend on http://127.0.0.1:3000"
$frontendArgs = "/c", "set NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000&& npm.cmd run start -- --hostname 127.0.0.1 --port 3000"
$frontend = Start-Process -FilePath "cmd.exe" -ArgumentList $frontendArgs -WorkingDirectory "$root\frontend" -PassThru -WindowStyle Hidden

Write-Host ""
Write-Host "TalentNet Demo is starting."
Write-Host "Frontend: http://127.0.0.1:3000"
Write-Host "Backend:  http://127.0.0.1:8000/api/health"
Write-Host "Press Ctrl+C in this window to stop the backend and frontend."

try {
  Wait-Process -Id $frontend.Id
} finally {
  Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
  Stop-Process -Id $frontend.Id -Force -ErrorAction SilentlyContinue
}
