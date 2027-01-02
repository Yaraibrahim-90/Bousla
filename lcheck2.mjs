import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
const tables = ["languages","language_levels","language_lessons","language_stage_words","language_quiz_questions","language_projects","language_progress","submissions"];
for (const t of tables) {
  const r = await sb.from(t).select("*").limit(3);
  console.log(t.padEnd(24), r.error ? "ERR " + r.error.code + " | " + r.error.message.slice(0,90) : "rows=" + r.data.length + " cols=" + (r.data[0] ? Object.keys(r.data[0]).join(",") : "-"));
}
const f = await sb.from("fields").select("id,slug,name_ar");
console.log("fields:", JSON.stringify(f.data));
const tr = await sb.from("tracks").select("id,title_ar,field_id,is_published");
console.log("tracks:", JSON.stringify(tr.data));
