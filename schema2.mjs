import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim();
const key = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const res = await fetch(url + '/rest/v1/challenges?limit=0&select=*', { headers: { apikey: key, Authorization: 'Bearer ' + key, Prefer: 'count=exact' } });
console.log('status', res.status);
console.log('content-range', res.headers.get('content-range'));
const txt = await res.text();
console.log(txt.slice(0, 300));
