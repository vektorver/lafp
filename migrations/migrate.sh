#!/bin/sh
set -e

: "${POSTGRES_DB:?}" "${POSTGRES_USER:?}" "${POSTGRES_PASSWORD:?}" "${PGRST_DB_PASSWORD:?}"

exec /liquibase/docker-entrypoint.sh \
  --url="jdbc:postgresql://${DB_HOST:-db}:${DB_PORT:-5432}/${POSTGRES_DB}" \
  --username="$POSTGRES_USER" \
  --password="$POSTGRES_PASSWORD" \
  --changelog-file=changelog/db.changelog-master.yaml \
  update \
  -Dpgrst_password="$PGRST_DB_PASSWORD"
