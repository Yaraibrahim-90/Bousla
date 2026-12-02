-- شغّليه في SQL Editor ← New query ← Run
create table if not exists public.stage_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  stage_key text not null check (char_length(stage_key) <= 40),
  mode text not null check (mode in ('daily','deadline')),
  minutes_per_day int check (minutes_per_day between 10 and 600),
  target_days int check (target_days between 3 and 400),
  updated_at timestamptz not null default now(),
  primary key (user_id, stage_key)
);
alter table public.stage_plans enable row level security;
drop policy if exists "plans_own" on public.stage_plans;
create policy "plans_own" on public.stage_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
