import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
const { data: enr } = await sb.from("enrollments").select("id, track_id, current_stage_id").limit(1);
const { data: stages } = await sb.from("stages").select("id, ord, name_ar").eq("track_id", enr[0].track_id).order("ord");
const { data: tasks } = await sb.from("day_tasks").select("id, stage_id, status").eq("enrollment_id", enr[0].id).limit(3);
const { data: students } = await sb.from("profiles").select("id, email, role").limit(6);
const { data: tracks } = await sb.from("tracks").select("id, slug").limit(3);
const out = {
  enrollment: enr[0],
  stage: stages[0]?.id, stageOrd: stages[0]?.ord, stages: stages.map(s => ({ id: s.id, ord: s.ord })),
  task: tasks.find(t => t.status === "todo")?.id ?? tasks[0]?.id, taskStage: tasks[0]?.stage_id,
  student: students.find(s => s.role === "student")?.id, admin: students.find(s => s.role === "admin")?.id,
  track: tracks[0]?.id, trackSlug: tracks[0]?.slug,
};
fs.writeFileSync("/workspace/shots/ids.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out).slice(0, 600));
