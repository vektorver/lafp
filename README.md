# LAFP

Сервис анализа футбольных контрактов.

## Сервисы

| Папка / сервис       | Описание                                         |
|----------------------|--------------------------------------------------|
| `db`                 | PostgreSQL                                       |
| `migrations/`        | Liquibase, схема БД; запускается до PostgREST    |
| `postgrest`          | PostgREST поверх схемы `api`                     |
| `storage`            | MinIO, хранилище загруженных файлов              |
| `backend/`           | Node.js / Express, API для фронтенда             |
| `frontend/`          | React + Vite, раздаётся через nginx              |

Снаружи доступен `frontend` (`APP_PORT`, по умолчанию 8080), запросы `/api/*` проксируются в `backend`.
Консоль MinIO слушает `127.0.0.1:9001`.

## Запуск

```sh
cp start.example.sh start.sh   # заполнить секреты
./start.sh
```

Приложение: http://localhost:8080

Аргументы передаются в `docker compose`:

```sh
./start.sh logs -f backend
./start.sh down -v   # удалить контейнеры, БД и файлы
```

## Миграции

Changelog лежит в `migrations/changelog`. Новые изменения добавляются отдельным файлом в `changes/` и подключаются в `db.changelog-master.yaml`. Применённые changeset'ы не редактируются.

Миграции выполняются при каждом `./start.sh`. Запустить отдельно:

```sh
./start.sh run --rm --build migrations
```

## Администратор

Создаётся при старте backend из `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Если пользователь с таким email уже есть, ему выдаётся роль администратора. Админ-панель: `/admin`.

## API

| Метод  | Путь                   | Описание                                             |
|--------|------------------------|------------------------------------------------------|
| POST   | `/api/auth/register`   | Регистрация                                          |
| POST   | `/api/auth/login`      | Вход                                                 |
| GET    | `/api/auth/me`         | Текущий профиль                                      |
| GET    | `/api/chats`           | Чаты пользователя                                    |
| POST   | `/api/chats`           | Загрузка файла, создаёт чат (multipart, поле `file`) |
| GET    | `/api/chats/:id`       | Чат                                                  |
| DELETE | `/api/chats/:id`       | Удаление чата и файла                                |
| GET    | `/api/admin/users`     | Пользователи (admin)                                 |
| DELETE | `/api/admin/users/:id` | Удаление пользователя с чатами и файлами (admin)     |
| GET    | `/api/admin/files`     | Загруженные файлы (admin)                            |
| DELETE | `/api/admin/files/:id` | Удаление файла (admin)                               |
| GET    | `/api/health`          | Проверка                                             |
