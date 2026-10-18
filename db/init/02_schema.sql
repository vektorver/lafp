create schema api;

create table api.users (
    id            uuid primary key default gen_random_uuid(),
    name          text not null check (char_length(name) between 1 and 100),
    email         text not null check (email = lower(email) and char_length(email) <= 254),
    password_hash text not null,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);

create unique index users_email_key on api.users (email);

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

grant usage on schema api to api_service;
grant select, insert, update on api.users to api_service;
