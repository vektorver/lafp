--liquibase formatted sql

--changeset lafp:reload-postgrest runAlways:true
-- Сброс кэша схемы PostgREST
notify pgrst, 'reload schema';
