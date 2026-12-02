-- شغّليه في SQL Editor ← New query ← Run

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
drop policy if exists "admins_self" on public.admins;
create policy "admins_self" on public.admins for select using (auth.uid() = user_id);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  stage_key text not null check (char_length(stage_key) <= 40),
  type text not null check (type in ('video','playlist','website','book')),
  title text not null check (char_length(title) <= 200),
  url text not null check (url ~* '^https?://'),
  language text not null check (language in ('ar','en')),
  why text not null default '' check (char_length(why) <= 400),
  parts jsonb not null check (jsonb_typeof(parts) = 'array' and jsonb_array_length(parts) <= 500),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sources_stage_idx on public.sources(stage_key);
alter table public.sources enable row level security;
drop policy if exists "sources_read" on public.sources;
drop policy if exists "sources_admin_write" on public.sources;
create policy "sources_read" on public.sources for select using (auth.role() = 'authenticated');
create policy "sources_admin_write" on public.sources for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.stage_choices (
  user_id uuid not null references auth.users(id) on delete cascade,
  stage_key text not null,
  source_ids uuid[] not null default '{}' check (cardinality(source_ids) <= 8),
  updated_at timestamptz not null default now(),
  primary key (user_id, stage_key)
);
alter table public.stage_choices enable row level security;
drop policy if exists "choices_own" on public.stage_choices;
create policy "choices_own" on public.stage_choices for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- خليكي إنتي أدمن (غيّري الإيميل لإيميلك اللي سجلتي بيه):
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR_EMAIL_HERE';
