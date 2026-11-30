-- Stratos HQ: full database schema.
--
-- FOR A BRAND-NEW SUPABASE PROJECT. An existing Stratos project already has
-- these tables: run seed/stratos_content.sql instead.
--
-- Reconstructed from the app's queries so a new project can be set up in one
-- step. It is still safe on an existing project: tables and indexes use
-- "if not exists", existing functions and signup triggers are kept, and
-- policies use their own stratos_* names, so nothing is dropped or replaced.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Reference data

create table if not exists public.niches (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_live boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price_ngn integer not null default 0,
  sort_order integer not null default 0,
  is_done_for_you boolean not null default false,
  feature_flags jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profiles (one row per auth user)

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  industry text,
  role text default 'Creator',
  instagram text,
  tiktok text,
  linkedin text,
  niche_id uuid references public.niches (id),
  plan_id uuid references public.plans (id),
  plan_start_date timestamptz default now(),
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now()
);

-- Create the profile row as soon as someone signs up. Existing projects usually
-- already have a signup trigger of their own, so this one is only added when
-- auth.users has no other trigger (and removed again if it would duplicate one).
create or replace function public.stratos_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

do $$
begin
  if exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass
      and not tgisinternal
      and tgname <> 'stratos_on_auth_user_created'
  ) then
    drop trigger if exists stratos_on_auth_user_created on auth.users;
  elsif not exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass and tgname = 'stratos_on_auth_user_created'
  ) then
    create trigger stratos_on_auth_user_created
      after insert on auth.users
      for each row execute function public.stratos_handle_new_user();
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Content

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  niche_id uuid references public.niches (id) on delete cascade,
  slug text,
  title text not null,
  description text,
  type text,
  category text,
  content_text text,
  asset_url text,
  min_plan_id uuid references public.plans (id),
  created_at timestamptz not null default now()
);

create index if not exists tools_niche_idx on public.tools (niche_id);

create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  niche_id uuid not null references public.niches (id) on delete cascade,
  day_number integer not null check (day_number between 1 and 30),
  title text not null,
  description text,
  tool_id uuid references public.tools (id) on delete set null,
  unique (niche_id, day_number)
);

-- ---------------------------------------------------------------------------
-- Per-user activity

create table if not exists public.user_progress (
  user_id uuid not null references public.users (id) on delete cascade,
  day_number integer not null check (day_number between 1 and 30),
  completed_at timestamptz,
  primary key (user_id, day_number)
);

create table if not exists public.user_tool_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  tool_id uuid not null references public.tools (id) on delete cascade,
  source text not null default 'tool_detail',
  used_at timestamptz not null default now()
);

create index if not exists user_tool_usage_user_idx on public.user_tool_usage (user_id, used_at desc);
create index if not exists user_tool_usage_tool_idx on public.user_tool_usage (tool_id);

create table if not exists public.user_settings (
  user_id uuid primary key references public.users (id) on delete cascade,
  nudge_time text not null default '7am',
  notify_daily boolean not null default true,
  notify_weekly boolean not null default true,
  notify_tools boolean not null default false,
  notify_community boolean not null default false,
  updated_at timestamptz not null default now()
);

-- How many times a tool has been opened (shown on the tool page). Only created
-- if missing: an existing version (whatever its return type) is kept as it is.
do $$
begin
  if to_regprocedure('public.get_tool_usage_count(uuid)') is null then
    create function public.get_tool_usage_count(tool_id_param uuid)
    returns integer
    language sql
    stable
    security definer
    set search_path = public
    as $fn$
      select count(*)::integer from public.user_tool_usage where tool_id = tool_id_param;
    $fn$;
  end if;
end;
$$;

grant execute on function public.get_tool_usage_count(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row level security

alter table public.niches enable row level security;
alter table public.plans enable row level security;
alter table public.users enable row level security;
alter table public.tools enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_tool_usage enable row level security;
alter table public.user_settings enable row level security;

-- Reference data and content: readable by everyone.
drop policy if exists stratos_read_niches on public.niches;
create policy stratos_read_niches on public.niches for select to anon, authenticated using (true);

drop policy if exists stratos_read_plans on public.plans;
create policy stratos_read_plans on public.plans for select to anon, authenticated using (true);

drop policy if exists stratos_read_tools on public.tools;
create policy stratos_read_tools on public.tools for select to anon, authenticated using (true);

drop policy if exists stratos_read_daily_tasks on public.daily_tasks;
create policy stratos_read_daily_tasks on public.daily_tasks for select to anon, authenticated using (true);

-- Profiles: each user can see and edit only their own row.
drop policy if exists stratos_users_select_own on public.users;
create policy stratos_users_select_own on public.users for select to authenticated using (id = auth.uid());

drop policy if exists stratos_users_insert_own on public.users;
create policy stratos_users_insert_own on public.users for insert to authenticated with check (id = auth.uid());

drop policy if exists stratos_users_update_own on public.users;
create policy stratos_users_update_own on public.users for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Progress, usage and settings: own rows only.
drop policy if exists stratos_progress_own on public.user_progress;
create policy stratos_progress_own on public.user_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists stratos_usage_select_own on public.user_tool_usage;
create policy stratos_usage_select_own on public.user_tool_usage for select to authenticated using (user_id = auth.uid());

drop policy if exists stratos_usage_insert_own on public.user_tool_usage;
create policy stratos_usage_insert_own on public.user_tool_usage for insert to authenticated with check (user_id = auth.uid());

drop policy if exists stratos_settings_own on public.user_settings;
create policy stratos_settings_own on public.user_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
