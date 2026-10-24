--liquibase formatted sql

--changeset lafp:004-analyses
create table api.analyses (
    id           uuid primary key default gen_random_uuid(),
    chat_id      uuid not null references api.chats (id) on delete cascade,
    file_id      uuid not null unique references api.files (id) on delete cascade,
    status       text not null default 'pending'
                 check (status in ('pending', 'processing', 'done', 'failed')),
    result       jsonb,
    error        text,
    model        text,
    attempts     int not null default 0,
    created_at   timestamptz not null default now(),
    updated_at   timestamptz not null default now(),
    completed_at timestamptz
);

create index analyses_chat_id_idx on api.analyses (chat_id);

create trigger analyses_touch_updated_at
    before update on api.analyses
    for each row execute function api.touch_updated_at();

grant select, insert, update on api.analyses to api_service;
--rollback drop table api.analyses;
