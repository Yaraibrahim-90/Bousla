-- أسئلة "مش عارف أبدأ منين": اختيار من متعدد، كل اختيار ليه نقاط على مجالات (slug:نقاط). من غير AI.
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  position int not null default 0,
  text text not null,
  active boolean not null default true
);
create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  position int not null default 0,
  text text not null,
  scores jsonb not null default '{}'::jsonb check (jsonb_typeof(scores) = 'object')
);
create table if not exists public.discovery_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  answers uuid[] not null,
  scores jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists discovery_results_user_idx on public.discovery_results(user_id, created_at desc);
create table if not exists public.tasters (
  user_id uuid not null references auth.users(id) on delete cascade,
  field_slug text not null,
  started_at timestamptz not null default now(),
  verdict text check (verdict in ('continue','another','notfit')),
  verdict_at timestamptz,
  primary key (user_id, field_slug)
);
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.discovery_results enable row level security;
alter table public.tasters enable row level security;
drop policy if exists "qq_read" on public.quiz_questions; drop policy if exists "qq_admin" on public.quiz_questions;
drop policy if exists "qo_read" on public.quiz_options; drop policy if exists "qo_admin" on public.quiz_options;
drop policy if exists "dr_own" on public.discovery_results; drop policy if exists "tasters_own" on public.tasters;
create policy "qq_read" on public.quiz_questions for select using (auth.role() = 'authenticated' and (active or public.is_admin()));
create policy "qq_admin" on public.quiz_questions for all using (public.is_admin()) with check (public.is_admin());
create policy "qo_read" on public.quiz_options for select using (auth.role() = 'authenticated');
create policy "qo_admin" on public.quiz_options for all using (public.is_admin()) with check (public.is_admin());
create policy "dr_own" on public.discovery_results for select using (auth.uid() = user_id);
create policy "tasters_own" on public.tasters for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- بيحسب النقاط من القاعدة (مش من المتصفح) ويحفظ النتيجة
create or replace function public.submit_quiz(opts uuid[]) returns jsonb language plpgsql security definer set search_path = public as $$
declare tot jsonb := '{}'::jsonb; o record; e record; qn int; n int;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select count(*) into qn from quiz_questions where active;
  select count(distinct qo.question_id) into n from quiz_options qo join quiz_questions q on q.id = qo.question_id where qo.id = any(opts) and q.active;
  if qn = 0 or n <> qn or coalesce(array_length(opts,1),0) <> qn then raise exception 'bad answers'; end if;
  for o in select scores from quiz_options where id = any(opts) loop
    for e in select key, value from jsonb_each_text(o.scores) loop
      tot := jsonb_set(tot, array[e.key], to_jsonb(coalesce((tot->>e.key)::numeric, 0) + e.value::numeric));
    end loop;
  end loop;
  insert into discovery_results(user_id, answers, scores) values (auth.uid(), opts, tot);
  return tot;
end $$;
revoke all on function public.submit_quiz(uuid[]) from public, anon;
grant execute on function public.submit_quiz(uuid[]) to authenticated;

-- بيانات أولية (مرة واحدة). الـ slug لازم يطابق slug المجال في الأدمن؛ المجالات غير المنشورة بتتتجاهل.
do $$
declare q uuid;
begin
  if exists (select 1 from quiz_questions) then return; end if;
  insert into quiz_questions(position,text) values (1,'أنهي نوع شغل بتنسى الوقت وإنت بتعمله؟') returning id into q;
  insert into quiz_options(question_id,position,text,scores) values
   (q,1,'أرتّب أرقام وجداول وأطلّع منها نتيجة','{"python":3,"data-analysis":3,"ai":1}'),
   (q,2,'أصمّم شكل حاجة وأظبّط تفاصيلها','{"ui-design":3}'),
   (q,3,'أكتب وأقنع وأتكلم مع ناس','{"digital-marketing":3,"product":1}'),
   (q,4,'أبني حاجة بتشتغل وأجرّبها','{"python":2,"ai":2,"cybersecurity":1}'),
   (q,5,'أنظّم ناس ومهام وأمشّيها','{"product":3}');
  insert into quiz_questions(position,text) values (2,'لما تقابل مشكلة صعبة، بتعمل إيه الأول؟') returning id into q;
  insert into quiz_options(question_id,position,text,scores) values
   (q,1,'أقسمها لخطوات صغيرة وأجرّب','{"python":2,"cybersecurity":2,"data-analysis":1}'),
   (q,2,'أدوّر على أمثلة وأستلهم منها','{"ui-design":2,"digital-marketing":1}'),
   (q,3,'أسأل ناس وأجمع آراءهم','{"product":3,"digital-marketing":1}'),
   (q,4,'أبص على الأرقام الأول','{"data-analysis":3,"python":1}');
  insert into quiz_questions(position,text) values (3,'تفضّل تشتغل إزاي؟') returning id into q;
  insert into quiz_options(question_id,position,text,scores) values
   (q,1,'لوحدي بتركيز','{"python":2,"cybersecurity":2,"data-analysis":1}'),
   (q,2,'مع فريق صغير','{"ui-design":1,"product":2,"ai":1}'),
   (q,3,'مع ناس كتير وتواصل مستمر','{"digital-marketing":3,"product":1}'),
   (q,4,'مفرقش معايا','{}');
  insert into quiz_questions(position,text) values (4,'تحب شغلك يطلّع إيه؟') returning id into q;
  insert into quiz_options(question_id,position,text,scores) values
   (q,1,'حاجة تتحسب وتتقاس بأرقام','{"data-analysis":3,"digital-marketing":1}'),
   (q,2,'حاجة تتشاف وتتلمس','{"ui-design":3}'),
   (q,3,'حاجة بتشتغل لوحدها','{"python":2,"ai":3}'),
   (q,4,'حاجة بتحمي أو بتصلّح','{"cybersecurity":3,"python":1}');
  insert into quiz_questions(position,text) values (5,'عايز تبدأ تشتغل في المجال بعد قد إيه؟') returning id into q;
  insert into quiz_options(question_id,position,text,scores) values
   (q,1,'في أقرب وقت (3 لـ 6 شهور)','{"data-analysis":2,"digital-marketing":2,"ui-design":1}'),
   (q,2,'حوالي سنة','{"python":1,"ui-design":1,"product":1}'),
   (q,3,'مش مستعجل، المهم أتعلم كويس','{"ai":2,"cybersecurity":2}');
end $$;
