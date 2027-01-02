import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const sb = createClient(env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim(), env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim());
await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
const { data } = await sb.from('stages').select('ord,project_brief_ar,project_criteria').eq('id','03b88973-7e45-431d-a664-015196451e1e').single();
console.log(JSON.stringify(data).slice(0,600));
