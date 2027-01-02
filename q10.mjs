import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
const p = await sb.from("profiles").select("*").limit(1);
console.log("profiles:", p.error?.message ?? Object.keys(p.data?.[0] ?? {}).join(","));
for (const t of ["projects","task_results","groups","group_members","challenge_checkins","challenge_members"]) {
  const r = await sb.from(t).select("*").limit(1);
  const cols = Object.keys(r.data?.[0] ?? {}).join(",");
  console.log(t, r.error?.message ?? (cols || "empty"));
}
