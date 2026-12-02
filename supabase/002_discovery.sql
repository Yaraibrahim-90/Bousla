-- شغّليه في SQL Editor ← New query ← Run
create table if not exists public.discovery_answers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) <= 5 and pg_column_size(answers) < 8000),
  updated_at timestamptz not null default now()
);
alter table public.discovery_answers enable row level security;
drop policy if exists "disc_select_own" on public.discovery_answers;
drop policy if exists "disc_insert_own" on public.discovery_answers;
drop policy if exists "disc_update_own" on public.discovery_answers;
create policy "disc_select_own" on public.discovery_answers for select using (auth.uid() = user_id);
create policy "disc_insert_own" on public.discovery_answers for insert with check (auth.uid() = user_id);
create policy "disc_update_own" on public.discovery_answers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
