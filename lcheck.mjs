import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const { data: auth, error: ae } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
console.log("login:", ae ? ae.message : "ok as " + auth.user.id);
const tables = ["languages","language_levels","language_lessons","language_stage_words","language_quiz_questions","language_projects","language_progress","fields","tracks","stages","stage_sources","sources","enrollments","stage_progress","submissions","badges","user_badges"];
for (const t of tables) {
  const r = await sb.from(t).select("*", { count: "exact", head: true });
  console.log(t.padEnd(24), r.error ? "ERR " + r.error.code + " " + r.error.message.slice(0,80) : "count=" + r.count);
}
