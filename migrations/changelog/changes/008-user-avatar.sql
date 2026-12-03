--liquibase formatted sql

--changeset lafp:008-user-avatar
-- Ключ объекта в MinIO, новый при каждой загрузке
alter table api.users add column avatar_key text;
--rollback alter table api.users drop column avatar_key;
