// delete exactly the rows tmpseed.mjs created, by id, in FK order
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const { error: ae } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
if (ae) throw ae;
const st = JSON.parse(fs.readFileSync("/workspace/shots/tmp-seed.json","utf8"));
const count = async (table, column, values) => {
  if (!values.length) return 0;
  const r = await sb.from(table).delete().in(column, values).select("id");
  if (r.error) { console.log("ERR", table, r.error.message.slice(0,90)); return -1; }
  return (r.data ?? []).length;
};
const out = {};
out.part_progress = await count("part_progress", "part_id", st.parts);
out.stage_words   = await count("stage_words", "stage_id", st.stages);
out.quiz          = await count("quiz_questions", "stage_id", st.stages);
out.stage_sources = await count("stage_sources", "stage_id", st.stages);
out.parts         = await count("source_parts", "source_id", st.sources);
out.sources       = await count("sources", "id", st.sources);
out.level_stages  = await count("level_stages", "level_id", st.levels);
out.levels        = await count("language_levels", "id", st.levels);
out.languages     = await count("languages", "id", [st.language]);
out.stages        = await count("stages", "id", st.stages);
out.tracks        = await count("tracks", "id", st.tracks);
out.fields        = await count("fields", "id", st.fields);
console.log(JSON.stringify(out));
// verification: nothing marked may remain
for (const [table, column] of [["fields","slug"],["tracks","slug"],["stages","name_ar"],["sources","title_ar"]]) {
  const r = await sb.from(table).select("id").ilike(column, `%${st.marker}%`);
  console.log("remaining", table, r.error ? "ERR " + r.error.message.slice(0,60) : (r.data ?? []).length);
}
