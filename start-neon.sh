#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ ! -f "$ROOT_DIR/.env" ]; then
  echo "ERROR: .env file not found. Copy .env.example to .env and fill in your Neon credentials first."
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "$ROOT_DIR/.env"
set +a

if [ -z "${NEON_DATASOURCE_URL:-}" ] || [ -z "${NEON_DATASOURCE_USERNAME:-}" ] || [ -z "${NEON_DATASOURCE_PASSWORD:-}" ]; then
  echo "ERROR: NEON_DATASOURCE_URL, NEON_DATASOURCE_USERNAME, and NEON_DATASOURCE_PASSWORD must be set in .env"
  exit 1
fi

echo "Starting FinTrack backend using Neon PostgreSQL (isolated 'fintrack' schema)..."
cd "$ROOT_DIR/backend"
# Unset SPRING_DATASOURCE_* so OS env vars never override application-neon.yml
exec env \
  -u SPRING_DATASOURCE_URL \
  -u SPRING_DATASOURCE_USERNAME \
  -u SPRING_DATASOURCE_PASSWORD \
  SPRING_PROFILES_ACTIVE=neon \
  mvn -B spring-boot:run -Dspring-boot.run.arguments="--server.port=${BACKEND_PORT:-8080}"
