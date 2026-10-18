--liquibase formatted sql

--changeset lafp:authenticator-password runAlways:true runOnChange:true
-- Пароль из окружения, применяется при каждом запуске
alter role authenticator password '${pgrst_password}';
