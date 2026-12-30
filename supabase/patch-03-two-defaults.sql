-- Yara's rule: every stage carries TWO default sources, one Arabic and one English.
-- 01-schema.sql had:  create unique index one_default_per_stage on stage_sources (stage_id) where is_default;
-- which allows only one default per stage. This replaces it with one default per language per stage.

alter table stage_sources add column if not exists lang lang_code;

update stage_sources ss
   set lang = s.lang
  from sources s
 where s.id = ss.source_id
   and ss.lang is null;

-- keep the mirrored language in step with the source it points at
create or replace function stage_sources_set_lang() returns trigger
language plpgsql as $$
begin
  select s.lang into new.lang from sources s where s.id = new.source_id;
  return new;
end $$;

drop trigger if exists stage_sources_lang on stage_sources;
create trigger stage_sources_lang
  before insert or update of source_id on stage_sources
  for each row execute function stage_sources_set_lang();

alter table stage_sources alter column lang set not null;

drop index if exists one_default_per_stage;

create unique index if not exists one_default_per_lang
  on stage_sources (stage_id, lang) where is_default;
