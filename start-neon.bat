@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

if not exist ".env" (
  echo [ERROR] .env file not found.
  echo Copy .env.example to .env and fill in NEON_DATASOURCE_URL, NEON_DATASOURCE_USERNAME, NEON_DATASOURCE_PASSWORD.
  pause
  exit /b 1
)

for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
  set "line=%%A"
  if not "!line:~0,1!"=="#" if not "%%A"=="" set "%%A=%%B"
)

if "%NEON_DATASOURCE_URL%"=="" (
  echo [ERROR] NEON_DATASOURCE_URL is missing in .env
  pause
  exit /b 1
)

set "SPRING_DATASOURCE_URL="
set "SPRING_DATASOURCE_USERNAME="
set "SPRING_DATASOURCE_PASSWORD="
set "SPRING_PROFILES_ACTIVE=neon"

echo Starting FinTrack Backend connected to Neon PostgreSQL (fintrack schema)...
start "FinTrack Backend (Neon)" cmd /k "cd /d %~dp0backend && mvn spring-boot:run"

echo Starting FinTrack Frontend on http://localhost:5173 ...
start "FinTrack Frontend" cmd /k "cd /d %~dp0frontend && if not exist node_modules npm install && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo Open http://localhost:5173 once both finish starting.
echo Demo Login: demo@fintrack.app / FinTrack2026!
pause
