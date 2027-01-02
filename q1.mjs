import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const pass = fs.readFileSync(".qa-pass","utf8").trim();
const { data: s, error: se } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: pass });
console.log("uid", s?.user?.id, se?.message);
const en = await sb.from("enrollments").select("*").eq("user_id", s.user.id);
console.log("en err", en.error?.message, "n", en.data?.length, JSON.stringify(en.data));
const all = await sb.from("day_tasks").select("id,stage_id,day_index,minutes,scheduled_for,status,title_ar").order("day_index");
console.log("tasks err", all.error?.message, "n", all.data?.length);
const byStage = {};
for (const r of all.data ?? []) { byStage[r.stage_id] = byStage[r.stage_id] || {n:0,min:0,days:new Set()}; byStage[r.stage_id].n++; byStage[r.stage_id].min += r.minutes||0; byStage[r.stage_id].days.add(r.scheduled_for); }
for (const k in byStage) console.log("stage", k, "rows", byStage[k].n, "min", byStage[k].min, "days", byStage[k].days.size, [...byStage[k].days].sort().slice(-3).join(" "));
