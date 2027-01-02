import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$", "m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
for (const col of ["id","name_ar","about_ar","is_official","track_id","created_by","created_at"]) {
  const r = await sb.from("groups").select(col).limit(1);
  console.log("groups."+col, r.error ? "MISSING" : "ok");
}
for (const col of ["user_id","role","group_id","joined_at"]) {
  const r = await sb.from("group_members").select(col).limit(1);
  console.log("group_members."+col, r.error ? "MISSING" : "ok");
}
