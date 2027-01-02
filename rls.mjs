import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const URL = g("NEXT_PUBLIC_SUPABASE_URL"), ANON = g("NEXT_PUBLIC_SUPABASE_ANON_KEY");

// 1) anonymous, no session
const anon = createClient(URL, ANON);
for (const t of ["fields","tracks","stages"]) {
  const r = await anon.from(t).select("*");
  console.log("ANON", t.padEnd(8), r.error ? "ERR " + r.error.code + " " + r.error.message.slice(0,60) : "rows=" + r.data.length);
}

// 2) signed in as admin
const sb = createClient(URL, ANON);
await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
for (const t of ["fields","tracks"]) {
  const r = await sb.from(t).select("*");
  console.log("ADMIN", t.padEnd(8), r.error ? "ERR " + r.error.code : "rows=" + r.data.length);
}

// 3) does public.is_admin() exist and what does it say for this session?
const rpc = await sb.rpc("is_admin");
console.log("rpc is_admin (admin session):", rpc.error ? "ERR " + rpc.error.code + " " + rpc.error.message.slice(0,80) : JSON.stringify(rpc.data));
const rpcAnon = await anon.rpc("is_admin");
console.log("rpc is_admin (anon):", rpcAnon.error ? "ERR " + rpcAnon.error.code + " " + rpcAnon.error.message.slice(0,80) : JSON.stringify(rpcAnon.data));

// 4) every profile with role
const p = await sb.from("profiles").select("email, role, name, field_id, daily_minutes");
console.log("PROFILES:", JSON.stringify(p.data, null, 0));
const me = await sb.auth.getUser();
console.log("my session email:", me.data.user?.email, "id:", me.data.user?.id);
