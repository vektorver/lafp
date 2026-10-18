--liquibase formatted sql

--changeset lafp:001-roles
-- Роли PostgREST: вход через authenticator, анонимный доступ без прав
create role authenticator login noinherit;
create role web_anon nologin;
create role api_service nologin;
grant web_anon, api_service to authenticator;
--rollback drop role api_service; drop role web_anon; drop role authenticator;

--changeset lafp:001-schema
create schema api;
grant usage on schema api to api_service;
--rollback drop schema api;
