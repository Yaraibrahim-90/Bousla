-- 007: الشخصية، التحديات، المجموعات
alter table public.profiles add column if not exists avatar text not null default 'A1' check (avatar ~ '^[A-Z][0-9]{1,2}$');

-- ============ التحديات ============
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default substr(md5(gen_random_uuid()::text), 1, 10),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('stage','free')),
  name text not null check (char_length(name) between 1 and 80),
  details text not null default '' check (char_length(details) <= 500),
  stage_key text check (stage_key is null or char_length(stage_key) <= 40),
  start_date date, end_date date,
  goal_hours numeric check (goal_hours is null or (goal_hours > 0 and goal_hours <= 10000)),
  mode text not null default 'against' check (mode in ('against','together')),
  created_at timestamptz not null default now(),
  check (kind = 'free' or stage_key is not null)
);
create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '', avatar text not null default 'A1',
  score numeric not null default 0, done_days int not null default 0, total_days int not null default 0,
  hours numeric not null default 0, streak int not null default 0,
  last_active_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
create table if not exists public.challenge_checkins (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  hours numeric check (hours is null or (hours >= 0 and hours <= 24)),
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now(),
  primary key (challenge_id, user_id, day)
);

create or replace function public.is_challenge_member(cid uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.challenge_members where challenge_id = cid and user_id = auth.uid());
$$;

alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;
alter table public.challenge_checkins enable row level security;
drop policy if exists "ch_read" on public.challenges;
drop policy if exists "ch_owner_write" on public.challenges;
drop policy if exists "chm_read" on public.challenge_members;
drop policy if exists "chm_update_own" on public.challenge_members;
drop policy if exists "chm_delete_own" on public.challenge_members;
drop policy if exists "chk_read" on public.challenge_checkins;
drop policy if exists "chk_write_own" on public.challenge_checkins;
create policy "ch_read" on public.challenges for select using (public.is_challenge_member(id));
create policy "ch_owner_write" on public.challenges for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "chm_read" on public.challenge_members for select using (public.is_challenge_member(challenge_id));
create policy "chm_update_own" on public.challenge_members for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "chm_delete_own" on public.challenge_members for delete using (user_id = auth.uid());
create policy "chk_read" on public.challenge_checkins for select using (public.is_challenge_member(challenge_id));
create policy "chk_write_own" on public.challenge_checkins for all using (user_id = auth.uid() and public.is_challenge_member(challenge_id)) with check (user_id = auth.uid() and public.is_challenge_member(challenge_id));

create or replace function public.create_challenge(p_kind text, p_name text, p_details text, p_stage_key text, p_start date, p_end date, p_hours numeric, p_mode text)
returns table(id uuid, code text)
language plpgsql security definer set search_path = public as $$
declare cid uuid; ccode text; pn text; pa text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if p_kind = 'stage' and not exists (select 1 from public.stages where key = p_stage_key) then raise exception 'unknown stage'; end if;
  insert into public.challenges (owner_id, kind, name, details, stage_key, start_date, end_date, goal_hours, mode)
  values (auth.uid(), p_kind, left(trim(p_name), 80), left(coalesce(p_details, ''), 500), case when p_kind = 'stage' then p_stage_key end, p_start, p_end, p_hours, coalesce(p_mode, 'against'))
  returning challenges.id, challenges.code into cid, ccode;
  select name, avatar into pn, pa from public.profiles where profiles.id = auth.uid();
  insert into public.challenge_members (challenge_id, user_id, name, avatar) values (cid, auth.uid(), coalesce(pn, ''), coalesce(pa, 'A1'));
  return query select cid, ccode;
end $$;

create or replace function public.join_challenge(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid; pn text; pa text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select id into cid from public.challenges where code = p_code;
  if cid is null then raise exception 'not found'; end if;
  select name, avatar into pn, pa from public.profiles where profiles.id = auth.uid();
  insert into public.challenge_members (challenge_id, user_id, name, avatar) values (cid, auth.uid(), coalesce(pn, ''), coalesce(pa, 'A1')) on conflict do nothing;
  return cid;
end $$;

create or replace function public.challenge_preview(p_code text)
returns table(name text, kind text, details text, owner_name text, stage_name text, member_count int)
language sql security definer set search_path = public stable as $$
  select c.name, c.kind, c.details,
    (select m.name from public.challenge_members m where m.challenge_id = c.id and m.user_id = c.owner_id),
    (select s.name from public.stages s where s.key = c.stage_key),
    (select count(*)::int from public.challenge_members m where m.challenge_id = c.id)
  from public.challenges c where c.code = p_code;
$$;
grant execute on function public.challenge_preview(text) to anon, authenticated;

-- ============ المجموعات ============
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default substr(md5(gen_random_uuid()::text), 1, 10),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  about text not null default '' check (char_length(about) <= 300),
  field_slug text check (field_slug is null or char_length(field_slug) <= 40),
  public boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '', avatar text not null default 'A1',
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default '',
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create table if not exists public.group_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.group_posts(id) on delete cascade,
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default '',
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists group_posts_idx on public.group_posts(group_id, created_at desc);
create index if not exists group_replies_idx on public.group_replies(post_id, created_at);

create or replace function public.is_group_member(gid uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.group_members where group_id = gid and user_id = auth.uid());
$$;
create or replace function public.is_group_owner(gid uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.groups where id = gid and owner_id = auth.uid());
$$;

-- الاسم بيتحط من السيرفر مش من العميل
create or replace function public.set_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.author_name := coalesce((select name from public.profiles where id = auth.uid()), '');
  return new;
end $$;
drop trigger if exists group_posts_author on public.group_posts;
drop trigger if exists group_replies_author on public.group_replies;
create trigger group_posts_author before insert on public.group_posts for each row execute function public.set_author();
create trigger group_replies_author before insert on public.group_replies for each row execute function public.set_author();

alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_posts enable row level security;
alter table public.group_replies enable row level security;
drop policy if exists "g_read" on public.groups;
drop policy if exists "g_owner_write" on public.groups;
drop policy if exists "gm_read" on public.group_members;
drop policy if exists "gm_delete_own" on public.group_members;
drop policy if exists "gp_read" on public.group_posts;
drop policy if exists "gp_insert" on public.group_posts;
drop policy if exists "gp_delete" on public.group_posts;
drop policy if exists "gr_read" on public.group_replies;
drop policy if exists "gr_insert" on public.group_replies;
drop policy if exists "gr_delete" on public.group_replies;
create policy "g_read" on public.groups for select using (public.is_group_member(id));
create policy "g_owner_write" on public.groups for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "gm_read" on public.group_members for select using (public.is_group_member(group_id));
create policy "gm_delete_own" on public.group_members for delete using (user_id = auth.uid());
create policy "gp_read" on public.group_posts for select using (public.is_group_member(group_id));
create policy "gp_insert" on public.group_posts for insert with check (public.is_group_member(group_id));
create policy "gp_delete" on public.group_posts for delete using (user_id = auth.uid() or public.is_group_owner(group_id));
create policy "gr_read" on public.group_replies for select using (public.is_group_member(group_id));
create policy "gr_insert" on public.group_replies for insert with check (public.is_group_member(group_id));
create policy "gr_delete" on public.group_replies for delete using (user_id = auth.uid() or public.is_group_owner(group_id));

create or replace function public.create_group(p_name text, p_about text, p_field text, p_public boolean)
returns table(id uuid, code text)
language plpgsql security definer set search_path = public as $$
declare gid uuid; gcode text; pn text; pa text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.groups (owner_id, name, about, field_slug, public)
  values (auth.uid(), left(trim(p_name), 60), left(coalesce(p_about, ''), 300), nullif(p_field, ''), coalesce(p_public, false))
  returning groups.id, groups.code into gid, gcode;
  select name, avatar into pn, pa from public.profiles where profiles.id = auth.uid();
  insert into public.group_members (group_id, user_id, name, avatar) values (gid, auth.uid(), coalesce(pn, ''), coalesce(pa, 'A1'));
  return query select gid, gcode;
end $$;

create or replace function public.join_group(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare gid uuid; pn text; pa text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select id into gid from public.groups where code = p_code;
  if gid is null then raise exception 'not found'; end if;
  select name, avatar into pn, pa from public.profiles where profiles.id = auth.uid();
  insert into public.group_members (group_id, user_id, name, avatar) values (gid, auth.uid(), coalesce(pn, ''), coalesce(pa, 'A1')) on conflict do nothing;
  return gid;
end $$;

create or replace function public.join_public_group(p_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare pn text; pa text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.groups where id = p_id and public) then raise exception 'not public'; end if;
  select name, avatar into pn, pa from public.profiles where profiles.id = auth.uid();
  insert into public.group_members (group_id, user_id, name, avatar) values (p_id, auth.uid(), coalesce(pn, ''), coalesce(pa, 'A1')) on conflict do nothing;
  return p_id;
end $$;

create or replace function public.group_preview(p_code text)
returns table(name text, about text, member_count int)
language sql security definer set search_path = public stable as $$
  select g.name, g.about, (select count(*)::int from public.group_members m where m.group_id = g.id) from public.groups g where g.code = p_code;
$$;
grant execute on function public.group_preview(text) to anon, authenticated;

create or replace function public.discover_groups()
returns table(id uuid, name text, about text, field_slug text, member_count int, is_member boolean)
language sql security definer set search_path = public stable as $$
  select g.id, g.name, g.about, g.field_slug,
    (select count(*)::int from public.group_members m where m.group_id = g.id),
    exists (select 1 from public.group_members m where m.group_id = g.id and m.user_id = auth.uid())
  from public.groups g where g.public order by 5 desc, g.created_at desc limit 30;
$$;

-- لما حد يغيّر اسمه أو شخصيته
create or replace function public.refresh_my_identity() returns void
language plpgsql security definer set search_path = public as $$
declare pn text; pa text;
begin
  select name, avatar into pn, pa from public.profiles where id = auth.uid();
  update public.challenge_members set name = coalesce(pn, ''), avatar = coalesce(pa, 'A1') where user_id = auth.uid();
  update public.group_members set name = coalesce(pn, ''), avatar = coalesce(pa, 'A1') where user_id = auth.uid();
end $$;
