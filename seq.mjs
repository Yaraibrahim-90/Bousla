import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const H={apikey:K,Authorization:`Bearer ${T}`};
const get=async p=>{const t=Date.now(); const r=await fetch(SB+'/rest/v1/'+p,{headers:H}); const j=await r.json(); return {ms:Date.now()-t,j};};
let t0=Date.now();
const a=await get('enrollments?select=*&order=started_at.desc&limit=1');
const trackId=a.j[0].track_id;
const b=await get(`stages?select=*&track_id=eq.${trackId}&order=ord.asc`);
const c=await get(`stage_progress?select=*&enrollment_id=eq.${a.j[0].id}`);
console.log('enrollment',a.ms,'stages',b.ms,'progress',c.ms,'total',Date.now()-t0,'| stages',b.j.length,'progress rows',c.j.length);
// what the app layout adds: profile + streak
const p1=await get('profiles?select=*&limit=1');
console.log('profile',p1.ms);
