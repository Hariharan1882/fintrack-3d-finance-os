#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=== FinTrack Laptop Launcher ==="
if [ ! -f "$ROOT_DIR/.env" ]; then
  echo "No .env found — copying .env.example -> .env"
  cp "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
fi

if command -v docker >/dev/null 2>&1; then
  echo "Starting local PostgreSQL 16 via Docker Compose..."
  (cd "$ROOT_DIR" && docker compose up -d postgres)
fi

echo "Starting Spring Boot backend on http://localhost:8080 ..."
(cd "$ROOT_DIR/backend" && mvn spring-boot:run) &
BACK_PID=$!

echo "Starting React frontend on http://localhost:5173 ..."
(cd "$ROOT_DIR/frontend" && ([ -d node_modules ] || npm install) && npm run dev) &
FRONT_PID=$!

trap 'echo "Stopping FinTrack..."; kill $BACK_PID $FRONT_PID 2>/dev/null || true' EXIT INT TERM
echo "Open http://localhost:5173  (Demo: demo@fintrack.app / FinTrack2026!)"
wait
