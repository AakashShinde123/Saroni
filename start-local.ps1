$ErrorActionPreference = "Stop"

Write-Host "Starting Welnaceuticals locally..." -ForegroundColor Green

# 1. Ensure PostgreSQL container is running
Write-Host "1/4 Starting local PostgreSQL via Docker..." -ForegroundColor Cyan
docker compose up -d postgres
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker failed. Please make sure Docker Desktop is running, or start PostgreSQL on localhost:5432." -ForegroundColor Red
    exit 1
}

# Wait for PostgreSQL to accept connections
Write-Host "Waiting for PostgreSQL to be ready..." -ForegroundColor Cyan
for ($i = 0; $i -lt 15; $i++) {
    docker exec welnaceuticals-postgres pg_isready -U postgres -d welnaceuticals *> $null
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Seconds 2
}

# 2. Install dependencies & Push Prisma schema and seed products
Write-Host "2/4 Setting up Backend..." -ForegroundColor Cyan
Push-Location "$PSScriptRoot\backend"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing backend dependencies (this may take a minute)..." -ForegroundColor Yellow
    npm install
}
npx prisma generate
npx prisma db push
node src/seeders/ebnl-products.seed.js
node src/seeders/admin-user.seed.js
Pop-Location

# Ensure frontend dependencies are installed
Push-Location "$PSScriptRoot\frontend"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies (this may take a minute)..." -ForegroundColor Yellow
    npm install
}
Pop-Location

# 3. Start Backend in a new PowerShell window
Write-Host "3/4 Launching Backend API on http://localhost:4000 ..." -ForegroundColor Cyan
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run dev"

# 4. Start Frontend in a new PowerShell window
Write-Host "4/4 Launching Frontend on http://localhost:3000 ..." -ForegroundColor Cyan
Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"

Write-Host "`nAll services started!" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:3000"
Write-Host "  Backend  : http://localhost:4000/health"
