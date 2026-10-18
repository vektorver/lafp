#!/usr/bin/env sh
# Шаблон: cp start.example.sh start.sh и заполнить секреты
set -e

export POSTGRES_DB=lafp
export POSTGRES_USER=
export POSTGRES_PASSWORD=
export PGRST_DB_PASSWORD=
export PGRST_JWT_SECRET=
export JWT_SECRET=
export JWT_TTL=7d
export APP_PORT=8080

cd "$(dirname "$0")"
# Без аргументов - запуск, иначе передать в docker compose
if [ $# -eq 0 ]; then
  docker compose up -d --build
else
  docker compose "$@"
fi
