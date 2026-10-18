--liquibase formatted sql

--changeset lafp:003-chats
create table api.chats (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid not null references api.users (id) on delete cascade,
    title      text not null check (char_length(title) between 1 and 255),
    created_at timestamptz not null default now()
);

create index chats_user_id_idx on api.chats (user_id, created_at desc);

grant select, insert, delete on api.chats to api_service;
--rollback drop table api.chats;

--changeset lafp:003-files
create table api.files (
    id            uuid primary key default gen_random_uuid(),
    chat_id       uuid not null references api.chats (id) on delete cascade,
    user_id       uuid not null references api.users (id) on delete cascade,
    original_name text not null check (char_length(original_name) between 1 and 255),
    mime_type     text not null,
    size          bigint not null check (size >= 0),
    storage_key   text not null unique,
    created_at    timestamptz not null default now()
);

create index files_chat_id_idx on api.files (chat_id);
create index files_user_id_idx on api.files (user_id);
create index files_created_at_idx on api.files (created_at desc);

grant select, insert, delete on api.files to api_service;
--rollback drop table api.files;
