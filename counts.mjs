import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const url = g("NEXT_PUBLIC_SUPABASE_URL");
console.log("URL:", url);
const sb = createClient(url, g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const { data: auth } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
console.log("user:", auth.user.id, auth.user.email);
const tables = ["fields","tracks","stages","sources","source_parts","stage_sources","quiz_questions","projects","profiles","enrollments","stage_progress","day_tasks","task_results","challenges","groups","challenge_checkins","group_posts","notifications","badges","user_badges","languages","language_levels","language_lessons","language_stage_words","language_quiz_questions","language_projects","language_progress"];
for (const t of tables) {
  const r = await sb.from(t).select("*");
  if (r.error) { console.log(t.padEnd(26), "ERR", r.error.code); continue; }
  const rows = r.data;
  let extra = "";
  if (t === "fields") extra = JSON.stringify(rows.map(x=>x.slug+":"+x.name_ar));
  if (t === "tracks") extra = JSON.stringify(rows.map(x=>({slug:x.slug,name:x.name_ar,pub:x.is_published,field:x.field_id})));
  if (t === "profiles") extra = JSON.stringify(rows.map(x=>({email:x.email,role:x.role,field:x.field_id})));
  if (t === "enrollments") extra = JSON.stringify(rows.map(x=>({track:x.track_id,cur:x.current_stage_id})));
  console.log(t.padEnd(26), "rows=" + rows.length, extra.slice(0,300));
}
