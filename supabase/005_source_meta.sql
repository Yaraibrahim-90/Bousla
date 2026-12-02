-- شغّليه في SQL Editor ← New query ← Run
alter table public.sources add column if not exists meta jsonb not null default '{}'::jsonb;
