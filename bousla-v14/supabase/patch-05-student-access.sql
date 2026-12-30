-- patch-05: what a signed-in student needs in order to use the study screens
-- Run once in the Supabase SQL editor, after the schema and the seed.
-- Safe to run twice.

-- ---------------------------------------------------------------------------
-- 1. Quiz questions: students can read the questions of a stage.
--
-- The schema only had the admin policy on quiz_questions, so a student could
-- not select a single row and every quiz screen came up empty. This adds a
-- read policy for signed-in users.
--
-- Trade-off, stated plainly: a direct read also exposes correct_index through
-- the REST API. The app still grades on the server (see grade_stage_quiz
-- below), so the stored score is trustworthy, but a determined student could
-- read the key with their own request. If you would rather not expose it at
-- all, say so and I will move the app to the RPC-only path: drop this policy
-- and use get_stage_quiz() instead, which never returns correct_index.
-- ---------------------------------------------------------------------------
drop policy if exists quiz_read on quiz_questions;
create policy quiz_read on quiz_questions
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- 2. Grading in the database.
-- The app already calls grade_stage_quiz(stage_id, answers) first and falls
-- back to counting in TypeScript when the function is missing. Creating it
-- means the score is computed where the answer key lives.
-- Returns a percentage 0-100, or null when the stage has no questions.
-- ---------------------------------------------------------------------------
create or replace function grade_stage_quiz(p_stage_id uuid, p_answers jsonb)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  total   int;
  correct int := 0;
  q       record;
begin
  select count(*) into total from quiz_questions where stage_id = p_stage_id;
  if total = 0 then
    return null;
  end if;

  for q in select id, correct_index from quiz_questions where stage_id = p_stage_id loop
    if p_answers ? q.id::text
       and (p_answers ->> q.id::text) ~ '^[0-9]+$'
       and (p_answers ->> q.id::text)::int = q.correct_index then
      correct := correct + 1;
    end if;
  end loop;

  return round((correct::numeric / total) * 100);
end;
$$;

grant execute on function grade_stage_quiz(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Reminder time.
-- img-017 shows a «وقت التذكير ٧ م» tile and the footer says the reminder
-- arrives at a set hour, but profiles has nowhere to keep it. This adds the
-- column with a 19:00 default. The screens that show it are wired to render
-- nothing until the column exists, so nothing breaks if this is skipped.
-- ---------------------------------------------------------------------------
alter table profiles add column if not exists reminder_hour int not null default 19;

-- ---------------------------------------------------------------------------
-- 4. Check.
-- ---------------------------------------------------------------------------
select
  (select count(*) from quiz_questions) as quiz_questions,
  (select count(*) from pg_policies where tablename = 'quiz_questions' and policyname = 'quiz_read') as quiz_read_policy,
  (select count(*) from pg_proc where proname = 'grade_stage_quiz') as grade_fn,
  (select count(*) from information_schema.columns
     where table_name = 'profiles' and column_name = 'reminder_hour') as reminder_column;
