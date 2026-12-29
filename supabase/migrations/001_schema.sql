-- Patak: Phase 1 schema. Run in Supabase SQL editor (whole file).
-- Safe to read: contains no secrets and no personal data.

-- ---------------------------------------------------------------
-- Allow-list. Nobody can read or write it from the app (no grants,
-- RLS on, no policies). Seed it by hand in the SQL editor.
-- ---------------------------------------------------------------
create table if not exists public.allowed_emails (
  email text primary key check (email = lower(email))
);
alter table public.allowed_emails enable row level security;
revoke all on public.allowed_emails from anon, authenticated;

-- True only for a Google-signed-in user whose email is on the allow-list.
-- app_metadata cannot be edited by the user (unlike user_metadata).
create or replace function public.is_allowed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((auth.jwt() -> 'app_metadata' ->> 'provider') = 'google', false)
    and exists (
      select 1 from public.allowed_emails a
      where a.email = lower(auth.jwt() ->> 'email')
    );
$$;
revoke all on function public.is_allowed() from public, anon;
grant execute on function public.is_allowed() to authenticated;

-- ---------------------------------------------------------------
-- Generic guard: block UPDATE / DELETE entirely on a table.
-- ---------------------------------------------------------------
create or replace function public.block_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception '% on % is not allowed: this table is append-only', tg_op, tg_table_name
    using errcode = '42501';
end;
$$;

-- ---------------------------------------------------------------
-- water_logs: permanent log. Insert, and void (once). Never delete.
-- ---------------------------------------------------------------
create table if not exists public.water_logs (
  id          uuid primary key default gen_random_uuid(),
  amount_ml   integer not null check (amount_ml between 1 and 5000),
  logged_at   timestamptz not null default now(),
  log_date    date not null default ((now() at time zone 'Asia/Manila')::date),
  voided_at   timestamptz,
  void_reason text check (char_length(void_reason) <= 200)
);
create index if not exists water_logs_log_date_idx on public.water_logs (log_date);
create index if not exists water_logs_logged_at_idx on public.water_logs (logged_at);

-- Server decides the time and the Manila day; clients cannot backdate.
create or replace function public.water_logs_before_insert()
returns trigger
language plpgsql
as $$
begin
  new.logged_at   := now();
  new.log_date    := (now() at time zone 'Asia/Manila')::date;
  new.voided_at   := null;
  new.void_reason := null;
  return new;
end;
$$;
drop trigger if exists water_logs_before_insert on public.water_logs;
create trigger water_logs_before_insert
  before insert on public.water_logs
  for each row execute function public.water_logs_before_insert();

-- The only allowed update: set voided_at (and an optional reason), once.
create or replace function public.water_logs_before_update()
returns trigger
language plpgsql
as $$
begin
  if old.voided_at is not null then
    raise exception 'A voided log entry is permanent and cannot be changed'
      using errcode = '42501';
  end if;
  if (new.id, new.amount_ml, new.logged_at, new.log_date)
     is distinct from (old.id, old.amount_ml, old.logged_at, old.log_date) then
    raise exception 'Log entries cannot be edited; void the entry and add a new one'
      using errcode = '42501';
  end if;
  if new.voided_at is null then
    raise exception 'The only allowed change is voiding an entry'
      using errcode = '42501';
  end if;
  new.voided_at := now();
  return new;
end;
$$;
drop trigger if exists water_logs_before_update on public.water_logs;
create trigger water_logs_before_update
  before update on public.water_logs
  for each row execute function public.water_logs_before_update();

drop trigger if exists water_logs_no_delete on public.water_logs;
create trigger water_logs_no_delete
  before delete on public.water_logs
  for each row execute function public.block_mutation();

drop trigger if exists water_logs_no_truncate on public.water_logs;
create trigger water_logs_no_truncate
  before truncate on public.water_logs
  for each statement execute function public.block_mutation();

alter table public.water_logs enable row level security;
revoke all on public.water_logs from anon, authenticated;
grant select, insert on public.water_logs to authenticated;
grant update (voided_at, void_reason) on public.water_logs to authenticated;

drop policy if exists water_logs_select on public.water_logs;
create policy water_logs_select on public.water_logs
  for select to authenticated using (public.is_allowed());

drop policy if exists water_logs_insert on public.water_logs;
create policy water_logs_insert on public.water_logs
  for insert to authenticated with check (public.is_allowed());

drop policy if exists water_logs_update on public.water_logs;
create policy water_logs_update on public.water_logs
  for update to authenticated
  using (public.is_allowed()) with check (public.is_allowed());
-- No DELETE policy: deletes are impossible through the API.

-- ---------------------------------------------------------------
-- goal_changes: history of the daily goal (2 L or 3 L). Insert-only.
-- Goal for a day = latest row with effective_date <= that day.
-- ---------------------------------------------------------------
create table if not exists public.goal_changes (
  id             uuid primary key default gen_random_uuid(),
  effective_date date not null,
  goal_ml        integer not null check (goal_ml in (2000, 3000)),
  created_at     timestamptz not null default now()
);
create index if not exists goal_changes_effective_idx
  on public.goal_changes (effective_date, created_at);

drop trigger if exists goal_changes_no_update on public.goal_changes;
create trigger goal_changes_no_update
  before update on public.goal_changes
  for each row execute function public.block_mutation();
drop trigger if exists goal_changes_no_delete on public.goal_changes;
create trigger goal_changes_no_delete
  before delete on public.goal_changes
  for each row execute function public.block_mutation();
drop trigger if exists goal_changes_no_truncate on public.goal_changes;
create trigger goal_changes_no_truncate
  before truncate on public.goal_changes
  for each statement execute function public.block_mutation();

alter table public.goal_changes enable row level security;
revoke all on public.goal_changes from anon, authenticated;
grant select, insert on public.goal_changes to authenticated;

drop policy if exists goal_changes_select on public.goal_changes;
create policy goal_changes_select on public.goal_changes
  for select to authenticated using (public.is_allowed());

drop policy if exists goal_changes_insert on public.goal_changes;
create policy goal_changes_insert on public.goal_changes
  for insert to authenticated with check (public.is_allowed());

-- ---------------------------------------------------------------
-- Realtime (RLS still applies to what each client receives).
-- ---------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'water_logs'
  ) then
    alter publication supabase_realtime add table public.water_logs;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'goal_changes'
  ) then
    alter publication supabase_realtime add table public.goal_changes;
  end if;
end $$;
