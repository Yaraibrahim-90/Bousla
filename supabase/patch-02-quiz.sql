-- Bousla — patch 02: let students answer the stage quiz without seeing the answers
-- The batch-1 schema only grants quiz_questions to admins (`quiz_admin`), so a student
-- gets zero rows and the "3-question quiz" step cannot work. These two functions expose
-- the questions WITHOUT correct_index, and grade answers on the server.

create or replace function public.get_stage_quiz(p_stage_id uuid)
returns table (id uuid, question_ar text, options jsonb, sort int)
language sql
stable
security definer
set search_path = public
as $$
  select q.id, q.question_ar, q.options, q.sort
  from quiz_questions q
  where q.stage_id = p_stage_id
  order by q.sort;
$$;

create or replace function public.grade_stage_quiz(p_stage_id uuid, p_answers jsonb)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    round(100.0 * count(*) filter (where (p_answers ->> q.id::text)::int = q.correct_index)
      / nullif(count(*), 0))
  , 0)::int
  from quiz_questions q
  where q.stage_id = p_stage_id;
$$;

grant execute on function public.get_stage_quiz(uuid) to authenticated;
grant execute on function public.grade_stage_quiz(uuid, jsonb) to authenticated;
