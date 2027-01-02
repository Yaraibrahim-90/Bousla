import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const sb = createClient(url, key);
const { error: e1 } = await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
console.log('login', e1?.message ?? 'ok');
for (const t of ['challenges','challenge_members','challenge_checkins','groups','group_members','group_posts']) {
  const { data, error } = await sb.from(t).select('*').limit(1);
  console.log(t, error ? 'ERR '+error.message : `ok rows=${data.length}`, data?.[0] ? Object.keys(data[0]).join(',') : '');
}
