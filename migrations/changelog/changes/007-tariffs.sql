--liquibase formatted sql

--changeset lafp:007-pipelines
-- Пайплайны анализа реализованы в analyzer, здесь только справочник
create table api.pipelines (
    code        text primary key check (code ~ '^[a-z][a-z0-9_]{0,31}$'),
    description text not null
);

insert into api.pipelines (code, description)
values ('base', 'Извлечение текста и разбор контракта моделью Cloud.ru');

grant select on api.pipelines to api_service;
--rollback drop table api.pipelines;

--changeset lafp:007-tariffs
create table api.tariffs (
    id          uuid primary key default gen_random_uuid(),
    pipeline    text not null references api.pipelines (code),
    title       text not null check (char_length(title) between 1 and 100),
    description text check (char_length(description) <= 255),
    price_rub   numeric(12, 2) not null check (price_rub >= 0),
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

create trigger tariffs_touch_updated_at
    before update on api.tariffs
    for each row execute function api.touch_updated_at();

grant select, insert, update, delete on api.tariffs to api_service;
--rollback drop table api.tariffs;

--changeset lafp:007-analyses-tariff
-- Название и цена копируются: тариф могут изменить или удалить
alter table api.analyses
    add column tariff_id    uuid references api.tariffs (id) on delete set null,
    add column pipeline     text not null default 'base' references api.pipelines (code),
    add column tariff_title text,
    add column price_rub    numeric(12, 2);

alter table api.analyses alter column pipeline drop default;
--rollback alter table api.analyses drop column tariff_id, drop column pipeline, drop column tariff_title, drop column price_rub;
