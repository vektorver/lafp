-- Роли PostgREST
\getenv pgrst_password PGRST_DB_PASSWORD

create role authenticator login noinherit password :'pgrst_password';

-- Анонимный доступ без прав
create role web_anon nologin;

-- Сервисная роль backend
create role api_service nologin;

grant web_anon, api_service to authenticator;
