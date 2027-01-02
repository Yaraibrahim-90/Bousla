import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const res = await fetch(url + '/rest/v1/', { headers: { apikey: key, Authorization: 'Bearer ' + key } });
const spec = await res.json();
console.log('top keys:', Object.keys(spec).join(','));
const defs = spec.definitions || spec.components?.schemas || {};
console.log('defs:', Object.keys(defs).slice(0, 30).join(','));
for (const t of ['challenges','challenge_members','challenge_checkins','groups','group_members','group_posts']) {
  const d = defs[t];
  console.log('==', t, d ? Object.keys(d.properties || {}).join(', ') : 'missing');
}
