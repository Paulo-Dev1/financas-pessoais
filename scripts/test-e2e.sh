#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

compose_file="docker-compose.e2e.yml"
database_url="postgresql://financas_e2e:financas_e2e_local@127.0.0.1:55432/financas_e2e"
docker compose -p financas-e2e -f "$compose_file" up -d --wait
cleanup() {
  docker compose -p financas-e2e -f "$compose_file" down
}
trap cleanup EXIT

DATABASE_URL="$database_url" pnpm --filter @financas-pessoais/api db:migrate
DATABASE_URL="$database_url" pnpm --filter @financas-pessoais/api db:seed:categories
DATABASE_URL="$database_url" pnpm --filter @financas-pessoais/web exec playwright install chromium
DATABASE_URL="$database_url" pnpm --filter @financas-pessoais/web exec playwright test
