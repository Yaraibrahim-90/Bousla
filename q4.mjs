import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
for (const t of ["languages","tracks","challenges","groups","enrollments","stage_tasks","stage_sources"]) {
  const { data, error, count } = await sb.from(t).select("*", { count: "exact" }).limit(3);
  console.log(t, "err:", error?.message ?? "-", "count:", count ?? data?.length);
}
