-- مكتبة الكورسات: الكورس = موضوع (مثلاً SQL) وجواه مصادر. المرحلة بتشاور على كورس، وكذا مرحلة تقدر تشاور على نفس الكورس.
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('tech','languages')),
  title text not null,
  blurb text not null default '',
  level text not null default '',
  published boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.courses enable row level security;
drop policy if exists "courses_read" on public.courses;
drop policy if exists "courses_admin_write" on public.courses;
create policy "courses_read" on public.courses for select using (auth.role() = 'authenticated' and (published or public.is_admin()));
create policy "courses_admin_write" on public.courses for all using (public.is_admin()) with check (public.is_admin());

alter table public.stages add column if not exists course_id uuid references public.courses(id) on delete set null;
alter table public.sources add column if not exists course_id uuid references public.courses(id) on delete cascade;
create index if not exists sources_course_idx on public.sources(course_id);
create index if not exists stages_course_idx on public.stages(course_id);

-- كورس لكل مرحلة موجودة (من غير تكرار لو اتشغل تاني)
do $$
declare s record; cid uuid;
begin
  for s in select st.id, st.name, f.section from public.stages st join public.fields f on f.id = st.field_id where st.course_id is null loop
    insert into public.courses(section, title) values (s.section, s.name) returning id into cid;
    update public.stages set course_id = cid where id = s.id;
  end loop;
end $$;
update public.sources so set course_id = st.course_id from public.stages st where st.key = so.stage_key and so.course_id is null;

-- مرحلة جديدة من الأدمن بتاخد كورس تلقائي، والمصدر الجديد بيتربط بكورس مرحلته
create or replace function public.stage_default_course() returns trigger language plpgsql security definer set search_path = public as $$
declare sec text; cid uuid;
begin
  if new.course_id is null then
    select section into sec from public.fields where id = new.field_id;
    insert into public.courses(section, title) values (coalesce(sec,'tech'), new.name) returning id into cid;
    new.course_id := cid;
  end if;
  return new;
end $$;
drop trigger if exists stage_default_course on public.stages;
create trigger stage_default_course before insert on public.stages for each row execute function public.stage_default_course();

create or replace function public.source_default_course() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.course_id is null then
    select course_id into new.course_id from public.stages where key = new.stage_key;
  end if;
  return new;
end $$;
drop trigger if exists source_default_course on public.sources;
create trigger source_default_course before insert on public.sources for each row execute function public.source_default_course();
