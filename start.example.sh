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

# MinIO
export MINIO_ROOT_USER=
export MINIO_ROOT_PASSWORD=
export MINIO_CONSOLE_PORT=9001
export S3_BUCKET=uploads

# RabbitMQ
export RABBITMQ_USER=
export RABBITMQ_PASSWORD=

# OpenAI: ключ обязателен для анализа документов
export OPENAI_API_KEY=
export OPENAI_MODEL=gpt-5.4-mini
# Необязательно: прокси-совместимый адрес API
export OPENAI_BASE_URL=
# Необязательно: цены модели, USD за 1 млн токенов (иначе из таблицы в analyzer/src/pricing.js)
export OPENAI_PRICE_INPUT=
export OPENAI_PRICE_CACHED=
export OPENAI_PRICE_OUTPUT=

# Администратор создаётся при старте backend
export ADMIN_EMAIL=
export ADMIN_PASSWORD=
export ADMIN_NAME=Администратор

cd "$(dirname "$0")"
# Без аргументов - запуск, иначе передать в docker compose
if [ $# -eq 0 ]; then
  docker compose up -d --build
else
  docker compose "$@"
fi
