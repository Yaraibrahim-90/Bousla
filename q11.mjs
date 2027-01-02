import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const anon = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
for (const t of ["challenge_checkins","challenge_members","challenges","groups"]) {
  const r = await anon.from(t).select("*", { count: "exact" }).limit(3);
  console.log("anon", t, "err:", r.error?.message ?? "-", "rows:", r.data?.length);
}
