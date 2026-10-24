--liquibase formatted sql

--changeset lafp:005-analyses-usage
alter table api.analyses
    add column input_tokens  int,
    add column cached_tokens int,
    add column output_tokens int,
    add column cost_usd      numeric(12, 6);

create index analyses_completed_at_idx on api.analyses (completed_at) where status = 'done';
--rollback alter table api.analyses drop column input_tokens, drop column cached_tokens, drop column output_tokens, drop column cost_usd;

--changeset lafp:005-usage-functions splitStatements:false
-- Итоги расхода за период (границы могут быть null)
create function api.usage_summary(p_from timestamptz default null, p_to timestamptz default null)
returns table (
    analyses      bigint,
    input_tokens  bigint,
    cached_tokens bigint,
    output_tokens bigint,
    cost_usd      numeric
)
language sql stable as $$
    select count(*),
           coalesce(sum(a.input_tokens), 0),
           coalesce(sum(a.cached_tokens), 0),
           coalesce(sum(a.output_tokens), 0),
           coalesce(sum(a.cost_usd), 0)
    from api.analyses a
    where a.status = 'done'
      and (p_from is null or a.completed_at >= p_from)
      and (p_to is null or a.completed_at < p_to);
$$;

create function api.usage_by_user(p_from timestamptz default null, p_to timestamptz default null)
returns table (
    user_id       uuid,
    name          text,
    email         text,
    analyses      bigint,
    input_tokens  bigint,
    output_tokens bigint,
    cost_usd      numeric
)
language sql stable as $$
    select u.id, u.name, u.email,
           count(*),
           coalesce(sum(a.input_tokens), 0),
           coalesce(sum(a.output_tokens), 0),
           coalesce(sum(a.cost_usd), 0)
    from api.analyses a
    join api.chats c on c.id = a.chat_id
    join api.users u on u.id = c.user_id
    where a.status = 'done'
      and (p_from is null or a.completed_at >= p_from)
      and (p_to is null or a.completed_at < p_to)
    group by u.id
    order by 7 desc, 4 desc;
$$;

create function api.usage_by_day(p_from timestamptz default null, p_to timestamptz default null, p_tz text default 'UTC')
returns table (
    day           date,
    analyses      bigint,
    input_tokens  bigint,
    output_tokens bigint,
    cost_usd      numeric
)
language sql stable as $$
    select (a.completed_at at time zone p_tz)::date,
           count(*),
           coalesce(sum(a.input_tokens), 0),
           coalesce(sum(a.output_tokens), 0),
           coalesce(sum(a.cost_usd), 0)
    from api.analyses a
    where a.status = 'done'
      and (p_from is null or a.completed_at >= p_from)
      and (p_to is null or a.completed_at < p_to)
    group by 1
    order by 1 desc;
$$;

-- По умолчанию функции доступны PUBLIC, включая анонимную роль PostgREST
revoke execute on function api.usage_summary(timestamptz, timestamptz) from public;
revoke execute on function api.usage_by_user(timestamptz, timestamptz) from public;
revoke execute on function api.usage_by_day(timestamptz, timestamptz, text) from public;
grant execute on function api.usage_summary(timestamptz, timestamptz) to api_service;
grant execute on function api.usage_by_user(timestamptz, timestamptz) to api_service;
grant execute on function api.usage_by_day(timestamptz, timestamptz, text) to api_service;
--rollback drop function api.usage_summary(timestamptz, timestamptz); drop function api.usage_by_user(timestamptz, timestamptz); drop function api.usage_by_day(timestamptz, timestamptz, text);
