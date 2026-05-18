#!/usr/bin/env sh
set -e

if [ "${INIT_DB:-false}" = "true" ]; then
  echo "Inicializando banco de dados..."
  if [ -z "${DATABASE_URL:-}" ]; then
    echo "DATABASE_URL não está definido." >&2
    exit 1
  fi
  echo "Executando schema.sql"
  psql "$DATABASE_URL" -f ./db/schema.sql
  echo "Executando seed"
  npm run seed
fi

exec node server.js
