import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const { data: s } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
const uid = s.user.id;
const ins = await sb.from("challenges").insert({ title_ar:"تحدي تجربة — بيتشال الصبح", daily_task_ar:"١٠ أسئلة مراجعة سريعة", days:30, minutes_per_day:20, starts_at:"2026-12-30", is_official:false, created_by: uid }).select("id").maybeSingle();
console.log("insert:", ins.error ? ins.error.message : ins.data);
if (ins.data) {
  const mem = await sb.from("challenge_members").insert({ challenge_id: ins.data.id, user_id: uid }).select("id");
  console.log("member insert:", mem.error ? mem.error.message : "ok");
}
