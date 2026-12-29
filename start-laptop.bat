@echo off
setlocal
cd /d "%~dp0"

if not exist ".env" (
  echo [ERROR] .env file not found.
  echo Copy .env.example to .env and fill in your PostgreSQL or Neon credentials first.
  pause
  exit /b 1
)

echo Checking Docker PostgreSQL (optional)...
docker compose up -d postgres >nul 2>&1

echo Starting FinTrack Spring Boot Backend on http://localhost:8080 ...
start "FinTrack Backend" cmd /k "cd /d %~dp0backend && mvn spring-boot:run"

echo Starting FinTrack React Frontend on http://localhost:5173 ...
start "FinTrack Frontend" cmd /k "cd /d %~dp0frontend && if not exist node_modules npm install && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo Open http://localhost:5173 once both finish starting.
echo Demo Login: demo@fintrack.app / FinTrack2026!
pause
