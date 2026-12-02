-- Run once in the Supabase SQL Editor after reviewing this migration.
begin;

create table public.skills (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  target_hours double precision not null,
  primary key (user_id, id),
  check (length(btrim(name)) > 0),
  check (target_hours between 0.01 and 1e306)
);

create table public.practice_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  skill_id text not null,
  minutes bigint not null,
  practice_date date not null,
  notes text not null,
  primary key (user_id, skill_id, id),
  foreign key (user_id, skill_id) references public.skills(user_id, id) on delete cascade,
  check (minutes between 1 and 9007199254740991)
);

create table public.daily_tasks (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  name text not null,
  primary key (user_id, id),
  check (length(btrim(name)) > 0)
);

create table public.daily_task_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id text not null,
  completed_on date not null,
  primary key (user_id, task_id, completed_on),
  foreign key (user_id, task_id) references public.daily_tasks(user_id, id) on delete cascade
);

create table public.knowledge_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null,
  category text not null,
  description text not null,
  url text not null,
  notes text not null,
  status text not null,
  primary key (user_id, id),
  check (length(btrim(title)) > 0 and length(btrim(category)) > 0 and length(btrim(description)) > 0),
  check (status in ('To Learn', 'Learning', 'Learned')),
  check (url = '' or url ~* '^https?://')
);

create table public.quick_references (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null,
  command text not null,
  category text not null,
  description text not null,
  primary key (user_id, id),
  check (length(btrim(title)) > 0 and length(btrim(category)) > 0 and length(btrim(command)) > 0)
);

create index on public.daily_task_completions (user_id, completed_on);

create table public.skilllog_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 0 check (revision >= 0)
);

create table public.skilllog_operations (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation_id text not null,
  primary key (user_id, operation_id)
);

alter table public.skills enable row level security;
revoke all on public.skills from public, anon, authenticated, service_role;
grant select on public.skills to authenticated;
create policy skills_select on public.skills for select to authenticated using ((select auth.uid()) = user_id);
create policy skills_insert on public.skills for insert to authenticated with check ((select auth.uid()) = user_id);
create policy skills_update on public.skills for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy skills_delete on public.skills for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.practice_sessions enable row level security;
revoke all on public.practice_sessions from public, anon, authenticated, service_role;
grant select on public.practice_sessions to authenticated;
create policy practice_sessions_select on public.practice_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy practice_sessions_insert on public.practice_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy practice_sessions_update on public.practice_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy practice_sessions_delete on public.practice_sessions for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.daily_tasks enable row level security;
revoke all on public.daily_tasks from public, anon, authenticated, service_role;
grant select on public.daily_tasks to authenticated;
create policy daily_tasks_select on public.daily_tasks for select to authenticated using ((select auth.uid()) = user_id);
create policy daily_tasks_insert on public.daily_tasks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy daily_tasks_update on public.daily_tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy daily_tasks_delete on public.daily_tasks for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.daily_task_completions enable row level security;
revoke all on public.daily_task_completions from public, anon, authenticated, service_role;
grant select on public.daily_task_completions to authenticated;
create policy daily_task_completions_select on public.daily_task_completions for select to authenticated using ((select auth.uid()) = user_id);
create policy daily_task_completions_insert on public.daily_task_completions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy daily_task_completions_update on public.daily_task_completions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy daily_task_completions_delete on public.daily_task_completions for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.knowledge_entries enable row level security;
revoke all on public.knowledge_entries from public, anon, authenticated, service_role;
grant select on public.knowledge_entries to authenticated;
create policy knowledge_entries_select on public.knowledge_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy knowledge_entries_insert on public.knowledge_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy knowledge_entries_update on public.knowledge_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy knowledge_entries_delete on public.knowledge_entries for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.quick_references enable row level security;
revoke all on public.quick_references from public, anon, authenticated, service_role;
grant select on public.quick_references to authenticated;
create policy quick_references_select on public.quick_references for select to authenticated using ((select auth.uid()) = user_id);
create policy quick_references_insert on public.quick_references for insert to authenticated with check ((select auth.uid()) = user_id);
create policy quick_references_update on public.quick_references for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy quick_references_delete on public.quick_references for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.skilllog_accounts enable row level security;
revoke all on public.skilllog_accounts from public, anon, authenticated, service_role;
grant select on public.skilllog_accounts to authenticated;
create policy skilllog_accounts_select on public.skilllog_accounts for select to authenticated using ((select auth.uid()) = user_id);
create policy skilllog_accounts_insert on public.skilllog_accounts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy skilllog_accounts_update on public.skilllog_accounts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.skilllog_operations enable row level security;
revoke all on public.skilllog_operations from public, anon, authenticated, service_role;
create policy skilllog_operations_select on public.skilllog_operations for select to authenticated using ((select auth.uid()) = user_id);
create policy skilllog_operations_insert on public.skilllog_operations for insert to authenticated with check ((select auth.uid()) = user_id);

-- Composite foreign keys require the parent and child to have the same owner.
-- Read the revision and records in one database snapshot.
create function public.skilllog_read(account_id uuid, local_day date)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'revision', coalesce((select revision from public.skilllog_accounts where user_id = (select auth.uid())), 0),
    'skills', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by id) from public.skills row_data where user_id = (select auth.uid())), '[]'::jsonb),
    'practice_sessions', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by id) from public.practice_sessions row_data where user_id = (select auth.uid())), '[]'::jsonb),
    'daily_tasks', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by id) from public.daily_tasks row_data where user_id = (select auth.uid())), '[]'::jsonb),
    'daily_task_completions', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by task_id) from public.daily_task_completions row_data where user_id = (select auth.uid()) and completed_on = local_day), '[]'::jsonb),
    'knowledge_entries', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by id) from public.knowledge_entries row_data where user_id = (select auth.uid())), '[]'::jsonb),
    'quick_references', coalesce((select jsonb_agg(to_jsonb(row_data) - 'user_id' order by id) from public.quick_references row_data where user_id = (select auth.uid())), '[]'::jsonb)
  ) where account_id = (select auth.uid());
$$;

-- Each save locks its account, checks the revision, and applies only changed rows.
-- The receipt makes a retry safe if the response was lost after committing.
create function public.skilllog_write(account_id uuid, expected_revision integer, request_id text, changes jsonb, importing boolean)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  owner_id pg_catalog.uuid := auth.uid();
  current_revision pg_catalog.int4;
  change_table pg_catalog.text;
  batch pg_catalog.jsonb;
  row_data pg_catalog.jsonb;
  key_field pg_catalog.text;
begin
  -- A definer function can bypass RLS. Every query below scopes rows to this
  -- verified owner, and composite foreign keys keep related rows in that account.
  if owner_id is null or account_id is null or owner_id <> account_id then
    raise exception 'Sign in to the requested account' using errcode = '42501';
  end if;

  if expected_revision is null or expected_revision < 0
      or request_id is null or pg_catalog.btrim(request_id) = ''
      or pg_catalog.length(request_id) > 200 or importing is null
      or pg_catalog.jsonb_typeof(changes) is distinct from 'object' then
    raise exception 'Invalid SkillLog write arguments' using errcode = '22023';
  end if;

  for change_table, batch in select key, value from pg_catalog.jsonb_each(changes) loop
    if change_table not in (
      'skills', 'practice_sessions', 'daily_tasks', 'daily_task_completions',
      'knowledge_entries', 'quick_references'
    ) or pg_catalog.jsonb_typeof(batch) is distinct from 'object'
      or pg_catalog.jsonb_typeof(batch->'save') is distinct from 'array'
      or pg_catalog.jsonb_typeof(batch->'remove') is distinct from 'array'
      or batch - 'save' - 'remove' <> '{}'::pg_catalog.jsonb then
      raise exception 'Invalid SkillLog change batch' using errcode = '22023';
    end if;

    if importing and pg_catalog.jsonb_array_length(batch->'remove') > 0 then
      raise exception 'Import cannot remove rows' using errcode = '22023';
    end if;

    for row_data in
      select value from pg_catalog.jsonb_array_elements((batch->'save') || (batch->'remove'))
    loop
      if pg_catalog.jsonb_typeof(row_data) is distinct from 'object' or row_data ? 'user_id' then
        raise exception 'Invalid SkillLog change row' using errcode = '22023';
      end if;

      for key_field in
        select pg_catalog.unnest(case change_table
          when 'practice_sessions' then array['id', 'skill_id']
          when 'daily_task_completions' then array['task_id', 'completed_on']
          else array['id']
        end)
      loop
        if pg_catalog.jsonb_typeof(row_data->key_field) is distinct from 'string'
            or pg_catalog.btrim(row_data->>key_field) = '' then
          raise exception 'Missing or invalid SkillLog row key' using errcode = '22023';
        end if;
      end loop;
    end loop;
  end loop;

  insert into public.skilllog_accounts (user_id) values (owner_id) on conflict do nothing;
  select revision into current_revision from public.skilllog_accounts where user_id = owner_id for update;

  if exists (select 1 from public.skilllog_operations where user_id = owner_id and operation_id = request_id) then
    return 'saved';
  end if;

  if importing and (current_revision <> 0
      or exists (select 1 from public.skills where user_id = owner_id)
      or exists (select 1 from public.practice_sessions where user_id = owner_id)
      or exists (select 1 from public.daily_tasks where user_id = owner_id)
      or exists (select 1 from public.daily_task_completions where user_id = owner_id)
      or exists (select 1 from public.knowledge_entries where user_id = owner_id)
      or exists (select 1 from public.quick_references where user_id = owner_id)) then
    return 'import_unavailable';
  end if;

  if current_revision <> expected_revision then
    return 'conflict';
  end if;

  -- Delete children before parents, then insert or update parents before children.
  delete from public.quick_references as target
  using pg_catalog.jsonb_populate_recordset(null::public.quick_references, coalesce(changes->'quick_references'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.id = removed.id;

  delete from public.knowledge_entries as target
  using pg_catalog.jsonb_populate_recordset(null::public.knowledge_entries, coalesce(changes->'knowledge_entries'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.id = removed.id;

  delete from public.daily_task_completions as target
  using pg_catalog.jsonb_populate_recordset(null::public.daily_task_completions, coalesce(changes->'daily_task_completions'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.task_id = removed.task_id and target.completed_on = removed.completed_on;

  delete from public.daily_tasks as target
  using pg_catalog.jsonb_populate_recordset(null::public.daily_tasks, coalesce(changes->'daily_tasks'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.id = removed.id;

  delete from public.practice_sessions as target
  using pg_catalog.jsonb_populate_recordset(null::public.practice_sessions, coalesce(changes->'practice_sessions'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.id = removed.id and target.skill_id = removed.skill_id;

  delete from public.skills as target
  using pg_catalog.jsonb_populate_recordset(null::public.skills, coalesce(changes->'skills'->'remove', '[]'::pg_catalog.jsonb)) as removed
  where not importing and target.user_id = owner_id and target.id = removed.id;

  insert into public.skills (user_id, id, name, target_hours)
  select owner_id, incoming.id, incoming.name, incoming.target_hours
  from pg_catalog.jsonb_populate_recordset(null::public.skills, coalesce(changes->'skills'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, id) do update set name = excluded.name, target_hours = excluded.target_hours
  where not importing;

  insert into public.practice_sessions (user_id, id, skill_id, minutes, practice_date, notes)
  select owner_id, incoming.id, incoming.skill_id, incoming.minutes, incoming.practice_date, incoming.notes
  from pg_catalog.jsonb_populate_recordset(null::public.practice_sessions, coalesce(changes->'practice_sessions'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, skill_id, id) do update set minutes = excluded.minutes, practice_date = excluded.practice_date, notes = excluded.notes
  where not importing;

  insert into public.daily_tasks (user_id, id, name)
  select owner_id, incoming.id, incoming.name
  from pg_catalog.jsonb_populate_recordset(null::public.daily_tasks, coalesce(changes->'daily_tasks'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, id) do update set name = excluded.name
  where not importing;

  insert into public.daily_task_completions (user_id, task_id, completed_on)
  select owner_id, incoming.task_id, incoming.completed_on
  from pg_catalog.jsonb_populate_recordset(null::public.daily_task_completions, coalesce(changes->'daily_task_completions'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, task_id, completed_on) do nothing;

  insert into public.knowledge_entries (user_id, id, title, category, description, url, notes, status)
  select owner_id, incoming.id, incoming.title, incoming.category, incoming.description, incoming.url, incoming.notes, incoming.status
  from pg_catalog.jsonb_populate_recordset(null::public.knowledge_entries, coalesce(changes->'knowledge_entries'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, id) do update set title = excluded.title, category = excluded.category, description = excluded.description, url = excluded.url, notes = excluded.notes, status = excluded.status
  where not importing;

  insert into public.quick_references (user_id, id, title, command, category, description)
  select owner_id, incoming.id, incoming.title, incoming.command, incoming.category, incoming.description
  from pg_catalog.jsonb_populate_recordset(null::public.quick_references, coalesce(changes->'quick_references'->'save', '[]'::pg_catalog.jsonb)) as incoming
  on conflict (user_id, id) do update set title = excluded.title, command = excluded.command, category = excluded.category, description = excluded.description
  where not importing;

  insert into public.skilllog_operations (user_id, operation_id) values (owner_id, request_id);
  update public.skilllog_accounts set revision = current_revision + 1 where user_id = owner_id;
  return 'saved';
end;
$$;

revoke execute on function public.skilllog_read(uuid, date) from public, anon, authenticated, service_role;
revoke execute on function public.skilllog_write(uuid, integer, text, jsonb, boolean) from public, anon, authenticated, service_role;
grant usage on schema public to authenticated;
grant execute on function public.skilllog_read(uuid, date) to authenticated;
grant execute on function public.skilllog_write(uuid, integer, text, jsonb, boolean) to authenticated;

commit;