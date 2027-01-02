import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
for (const t of ["projects","task_results","stage_progress","quiz_questions"]) {
  const { data, error } = await sb.from(t).select("*").limit(5);
  console.log(t, error?.message ?? "", data?.length, JSON.stringify(data?.[0] ?? null).slice(0,300));
}
