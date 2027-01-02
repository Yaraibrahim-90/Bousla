import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
const { data: links } = await sb.from("stage_sources").select("source_id, is_default, sort").eq("stage_id","03b88973-7e45-431d-a664-015196451e1e");
for (const l of links ?? []) {
  const p = await sb.from("source_parts").select("ord", { count: "exact" }).eq("source_id", l.source_id);
  const s = await sb.from("sources").select("title_ar, type").eq("id", l.source_id).maybeSingle();
  console.log(l.source_id.slice(0,8), l.is_default ? "default" : "", "parts:", p.count, "|", s.data?.type, s.data?.title_ar?.slice(0,30));
}
