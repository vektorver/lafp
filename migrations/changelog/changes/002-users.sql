--liquibase formatted sql

--changeset lafp:002-users
create table api.users (
    id            uuid primary key default gen_random_uuid(),
    name          text not null check (char_length(name) between 1 and 100),
    email         text not null check (email = lower(email) and char_length(email) <= 254),
    password_hash text not null,
    role          text not null default 'user' check (role in ('user', 'admin')),
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create unique index users_email_key on api.users (email);

grant select, insert, update, delete on api.users to api_service;
--rollback drop table api.users;

--changeset lafp:002-users-updated-at splitStatements:false
create function api.touch_updated_at() returns trigger
language plpgsql as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

create trigger users_touch_updated_at
    before update on api.users
    for each row execute function api.touch_updated_at();
--rollback drop trigger users_touch_updated_at on api.users; drop function api.touch_updated_at();
