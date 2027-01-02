import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const sb = createClient(env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim(), env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim());
await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
const track='32befd1e-9f91-43cc-ae99-3493f982a19b';
const { data: stages } = await sb.from('stages').select('id,ord,name_ar,est_minutes').eq('track_id',track).order('ord');
const ids = stages.map(s=>s.id);
const { data: links } = await sb.from('stage_sources').select('stage_id,is_default,source:sources(title_ar,total_minutes,is_free)').in('stage_id',ids);
let totalAll=0, totalDefault=0, totalMin=0;
for (const s of stages) {
  const rows = links.filter(l=>l.stage_id===s.id);
  const all = rows.reduce((a,r)=>a+(r.source?.total_minutes??0),0);
  const def = rows.filter(r=>r.is_default).reduce((a,r)=>a+(r.source?.total_minutes??0),0);
  const min = rows.length ? Math.min(...rows.map(r=>r.source?.total_minutes??0)) : 0;
  totalAll+=all; totalDefault+=def; totalMin+=min;
  console.log(s.ord, s.name_ar.slice(0,20), 'est',s.est_minutes, 'srcs',rows.length,'def',rows.filter(r=>r.is_default).length,'all',all,'defMin',def,'min',min);
}
console.log('TOTAL all',totalAll,'default',totalDefault,'min',totalMin);
