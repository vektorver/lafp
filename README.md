# LAFP

Сервис анализа футбольных контрактов.

## Сервисы

| Папка / сервис       | Описание                                         |
|----------------------|--------------------------------------------------|
| `db`                 | PostgreSQL                                       |
| `migrations/`        | Liquibase, схема БД; запускается до PostgREST    |
| `postgrest`          | PostgREST поверх схемы `api`                     |
| `storage`            | MinIO, хранилище загруженных файлов              |
| `queue`              | RabbitMQ, очередь задач анализа                  |
| `analyzer/`          | Анализ документов через Cloud.ru API             |
| `vectors`            | Qdrant, векторное хранилище для RAG              |
| `rag/`               | API поиска по Qdrant (внутренний)                |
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

## Анализ документов

1. Backend сохраняет файл в MinIO, создаёт запись в `api.analyses` и публикует задачу в очередь `analysis.requests`.
2. `analyzer` извлекает текст (DOCX — mammoth, PDF — pdf.js) и запрашивает у модели Cloud.ru Foundation Models структурированный разбор по JSON-схеме. PDF без текстового слоя (сканы) не обрабатываются: API принимает только текст.
3. Результат сохраняется в `api.analyses.result`, фронтенд опрашивает чат, пока анализ выполняется.

Временные ошибки API повторяются через очередь `analysis.requests.retry` (до `ANALYSIS_MAX_ATTEMPTS`, по умолчанию 3). Неудавшийся анализ можно перезапустить из чата.

Настройки в `start.sh`: `LLM_API_KEY` (обязательно; сервисный аккаунт Cloud.ru → API-ключ), `LLM_MODEL`. Необязательно: `LLM_BASE_URL`, в docker-compose не пробрасываются `LLM_MAX_TOKENS`, `LLM_TIMEOUT_MS` (значения по умолчанию в `analyzer/src/config.js`). Доступные модели: `GET https://foundation-models.api.cloud.ru/v1/models`.

Для каждого анализа сохраняются токены и стоимость в рублях. Цена берётся из каталога моделей Cloud.ru (`/v1/models`) на момент анализа. Сводка — во вкладке «Расход» админ-панели.

## Тарифы

Перед загрузкой контракта пользователь выбирает тариф. Тарифы задаёт администратор во вкладке «Тарифы»: пайплайн, название, описание, цена в рублях.

Пайплайн — способ анализа, реализованный в `analyzer/src/pipelines.js`; справочник кодов — таблица `api.pipelines`. Сейчас доступен `base`: извлечение текста и разбор одной моделью. Новый пайплайн добавляется функцией в `pipelines.js` и строкой в `api.pipelines` (миграцией).

Анализ хранит ссылку на тариф, его название, цену и пайплайн на момент загрузки, поэтому изменение или удаление тарифа не влияет на уже загруженные контракты.

## RAG

Заготовка: `rag` хранит векторы в коллекции Qdrant (`RAG_COLLECTION`, размерность `RAG_VECTOR_SIZE`, косинусная метрика) и ищет по ним. Наружу не открыт, остальные сервисы его пока не используют. Эмбеддинги передаются готовыми.

Внутренний API (`http://rag:4100`):

| Метод | Путь             | Тело                                                        |
|-------|------------------|-------------------------------------------------------------|
| GET   | `/health`        | — ; состояние коллекции и число точек                       |
| PUT   | `/points`        | `{ points: [{ id, vector, payload }] }`; id — UUID или число |
| POST  | `/search`        | `{ vector, limit?, filter?, scoreThreshold? }`              |
| POST  | `/points/delete` | `{ ids }` или `{ filter }`                                  |

`filter` — фильтр Qdrant по payload, например `{ "must": [{ "key": "chat_id", "match": { "value": "..." } }] }`.

## Деплой

`.github/workflows/deploy.yml` при каждом push в `main` (или вручную, Run workflow):

1. копирует код на сервер через rsync (без `.git`, `node_modules`, `start.sh`);
2. записывает `start.sh` из секрета `START_SH`;
3. выполняет `./start.sh` (сборка, миграции, перезапуск) и проверяет `/api/health`.

Данные хранятся в docker-томах и между деплоями сохраняются.

Требования к серверу: Docker с compose-плагином, `rsync`, `curl`; пользователь деплоя в группе `docker` и с правом записи в каталог деплоя. Рекомендуется от 2 ГБ RAM, со сборкой образов на сервере — от 4 ГБ.

Секреты репозитория (Settings → Secrets and variables → Actions):

| Секрет               | Значение                                              |
|----------------------|-------------------------------------------------------|
| `DEPLOY_HOST`        | адрес сервера                                         |
| `DEPLOY_USER`        | пользователь SSH                                      |
| `DEPLOY_PORT`        | порт SSH (необязательно, по умолчанию 22)             |
| `DEPLOY_PATH`        | каталог на сервере (необязательно, `/opt/lafp`)       |
| `DEPLOY_SSH_KEY`     | приватный ключ для деплоя                             |
| `DEPLOY_KNOWN_HOSTS` | вывод `ssh-keyscan -p <порт> <адрес>`                 |
| `START_SH`           | полное содержимое `start.sh` с боевыми секретами      |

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
| PATCH  | `/api/profile`         | Смена имени                                          |
| POST   | `/api/profile/password`| Смена пароля: `currentPassword`, `newPassword`       |
| PUT    | `/api/profile/avatar`  | Фото профиля (multipart, поле `avatar`, до 2 МБ)     |
| DELETE | `/api/profile/avatar`  | Удаление фото профиля                                |
| GET    | `/api/avatars/:name`   | Файл фото профиля (без авторизации)                  |
| GET    | `/api/chats`           | Чаты пользователя                                    |
| POST   | `/api/chats`           | Загрузка файла, создаёт чат (multipart, поле `file`) |
| GET    | `/api/chats/:id`       | Чат                                                  |
| DELETE | `/api/chats/:id`       | Удаление чата и файла                                |
| POST   | `/api/chats/:id/analyses/:analysisId/retry` | Повтор неудавшегося анализа    |
| GET    | `/api/admin/users`     | Пользователи (admin)                                 |
| DELETE | `/api/admin/users/:id` | Удаление пользователя с чатами и файлами (admin)     |
| GET    | `/api/admin/files`     | Загруженные файлы (admin)                            |
| GET    | `/api/admin/usage`     | Расход токенов: `from`, `to` (ISO), `tz` (admin)     |
| DELETE | `/api/admin/files/:id` | Удаление файла (admin)                               |
| GET    | `/api/health`          | Проверка                                             |
