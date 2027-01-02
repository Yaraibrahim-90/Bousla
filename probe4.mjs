import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const sb = createClient(env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim(), env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim());
await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
for (const t of ['fields','tracks']) {
  const { data, error } = await sb.from(t).select('*');
  console.log(t, error ? 'ERR '+error.message : JSON.stringify(data).slice(0,900));
}
