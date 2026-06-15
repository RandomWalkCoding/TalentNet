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

Write-Host "Installing backend dependencies..."
& $python -m pip install -i https://pypi.tuna.tsinghua.edu.cn/simple -r "$root\backend\requirements.txt"

Write-Host "Installing frontend dependencies..."
Push-Location "$root\frontend"
npm.cmd install
Pop-Location

Write-Host "Resetting demo seed data..."
Push-Location "$root\backend"
& $python -m scripts.reset_seed
Pop-Location

Write-Host "Starting backend on http://127.0.0.1:8000"
$backend = Start-Process -FilePath $python -ArgumentList "-m","uvicorn","app.main:app","--host","127.0.0.1","--port","8000" -WorkingDirectory "$root\backend" -PassThru -WindowStyle Hidden

Write-Host "Starting frontend on http://127.0.0.1:3000"
$frontend = Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev","--","--hostname","127.0.0.1","--port","3000" -WorkingDirectory "$root\frontend" -PassThru

Write-Host ""
Write-Host "TalentNet Demo is starting."
Write-Host "Frontend: http://127.0.0.1:3000"
Write-Host "Backend:  http://127.0.0.1:8000/api/health"
Write-Host "Press Ctrl+C in this window, then close spawned processes if needed."
Start-Process "http://127.0.0.1:3000"

try {
  Wait-Process -Id $frontend.Id
} finally {
  Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
}
