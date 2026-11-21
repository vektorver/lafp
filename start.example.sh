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

# Cloud.ru Foundation Models: ключ обязателен для анализа документов
export LLM_API_KEY=
export LLM_MODEL=deepseek-ai/DeepSeek-V4-Pro

# RAG: коллекция Qdrant и размерность векторов эмбеддинг-модели
export RAG_COLLECTION=documents
export RAG_VECTOR_SIZE=1024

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
