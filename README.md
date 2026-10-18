# LAFP

Сервис анализа футбольных контрактов.

## Сервисы

| Папка       | Описание                                  |
|-------------|-------------------------------------------|
| `db/`       | PostgreSQL + PostgREST, схема в `db/init` |
| `backend/`  | Node.js / Express, API для фронтенда      |
| `frontend/` | React + Vite, раздаётся через nginx       |

Снаружи доступен только `frontend`, запросы `/api/*` проксируются в `backend`.

## Запуск

```sh
cp start.example.sh start.sh   # заполнить секреты
./start.sh
```

Приложение: http://localhost:8080

Аргументы передаются в `docker compose`:

```sh
./start.sh logs -f backend
./start.sh down -v   # удалить контейнеры и том БД
```

Скрипты в `db/init` выполняются только при первом создании тома.

## API

| Метод | Путь                 | Описание        |
|-------|----------------------|-----------------|
| POST  | `/api/auth/register` | Регистрация     |
| POST  | `/api/auth/login`    | Вход            |
| GET   | `/api/auth/me`       | Текущий профиль |
| GET   | `/api/health`        | Проверка        |
