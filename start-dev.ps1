# Welnaceuticals - Start Dev Environment
# Run this script once to start backend + frontend.
# They keep running even if you close this terminal window.

Write-Host "Starting Welnaceuticals Dev Environment..." -ForegroundColor Cyan

# 1. Ensure Docker postgres is running
Write-Host "[1/3] Starting PostgreSQL..." -ForegroundColor Yellow
docker-compose up -d postgres 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Could not start Docker postgres. Make sure Docker Desktop is running." -ForegroundColor Red
} else {
    Write-Host "  PostgreSQL OK" -ForegroundColor Green
}

Start-Sleep -Seconds 2

# 2. Start backend in a new persistent window
Write-Host "[2/3] Starting Backend (port 4000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; node src/server.js" -WindowStyle Normal
Write-Host "  Backend started in new window" -ForegroundColor Green

Start-Sleep -Seconds 2

# 3. Start frontend in another new window
Write-Host "[3/3] Starting Frontend (port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev" -WindowStyle Normal
Write-Host "  Frontend started in new window" -ForegroundColor Green

Write-Host ""
Write-Host "Done! Open http://localhost:3000 in your browser." -ForegroundColor Cyan
Write-Host "Backend API: http://localhost:4000/api/v1" -ForegroundColor Cyan
Write-Host ""
Write-Host "To stop: close the backend and frontend PowerShell windows." -ForegroundColor Gray
