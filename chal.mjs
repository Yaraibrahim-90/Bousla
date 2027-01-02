import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const sb = createClient(url, key);
const { data: auth, error: e1 } = await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
console.log('login', e1?.message ?? 'ok', 'uid', auth?.user?.id);
const payload = {
  title_ar: 'تحدي تجربة الحذف',
  daily_task_ar: 'تمرين واحد في بايثون',
  days: 30,
  minutes_per_day: 20,
  starts_at: new Date().toISOString().slice(0,10),
  rules: ['ستريك ما يتكسرش'],
  is_official: false,
  created_by: auth.user.id,
};
const ins = await sb.from('challenges').insert(payload).select('*').maybeSingle();
console.log('insert error:', ins.error?.message ?? 'none');
console.log('row:', ins.data ? JSON.stringify({id: ins.data.id, title: ins.data.title_ar, days: ins.data.days, rules: ins.data.rules}) : 'null');
if (ins.data) {
  const mem = await sb.from('challenge_members').insert({ challenge_id: ins.data.id, user_id: auth.user.id }).select('*').maybeSingle();
  console.log('member error:', mem.error?.message ?? 'none', mem.data ? 'row ok' : 'no row');
  const del = await sb.from('challenges').delete().eq('id', ins.data.id).select('id');
  console.log('delete error:', del.error?.message ?? 'none', 'deleted', del.data?.length ?? 0);
  const left = await sb.from('challenges').select('id');
  console.log('remaining challenges:', left.data?.length ?? 'n/a');
}
