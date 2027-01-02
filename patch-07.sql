-- patch-07: questions keyed to a source + a second in the video, not to a slice.
-- Slices depend on the student's daily minutes, so a question is stored at the point in
-- the source where it belongs and every plan that crosses that second shows it.

alter table quiz_questions add column if not exists source_id uuid references sources(id) on delete cascade;
alter table quiz_questions add column if not exists start_second int;
alter table quiz_questions add column if not exists reason_ar text;

create index if not exists quiz_questions_source_start_idx on quiz_questions (source_id, start_second);

-- students read the questions that fall inside a slice, without the answer key
create or replace function public.get_slice_quiz(p_source_id uuid, p_from int, p_to int)
returns table (id uuid, question_ar text, options jsonb, sort int, start_second int)
language sql
security definer
set search_path = public
as $$
  select q.id, q.question_ar, q.options, q.sort, coalesce(q.start_second, 0)
  from quiz_questions q
  where q.source_id = p_source_id
    and coalesce(q.start_second, 0) >= p_from
    and coalesce(q.start_second, 0) < p_to
  order by coalesce(q.start_second, 0), q.sort;
$$;

grant execute on function public.get_slice_quiz(uuid, int, int) to authenticated;

-- check: how many questions are attached to a source and a second so far
select count(*) as questions, count(source_id) as with_source, count(start_second) as with_second
from quiz_questions;
