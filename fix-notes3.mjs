import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const HER='3bdb13d6-19e7-46a9-8407-763d43b29a3c';
const {cid}=JSON.parse(fs.readFileSync('/tmp/poster-ids.json','utf8'));
const tk=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const call=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,t:await r.text()};};
const rows=JSON.parse((await call(`challenge_checkins?challenge_id=eq.${cid}&user_id=eq.${HER}&select=day_on,note_ar&order=day_on`,'GET')).t);
for (const row of rows) {
  if (!String(row.note_ar??'').trim().startsWith('[')) continue;
  const note=JSON.parse(row.note_ar)[0]??'';
  await call(`challenge_checkins?challenge_id=eq.${cid}&user_id=eq.${HER}&day_on=eq.${row.day_on}`,'DELETE');
  const ins=await call('challenge_checkins','POST',{challenge_id:cid,user_id:HER,day_on:row.day_on,note_ar:note});
  console.log(row.day_on, ins.s, note.slice(0,30));
}
console.log((await call(`challenge_checkins?challenge_id=eq.${cid}&user_id=eq.${HER}&select=day_on,note_ar&order=day_on`,'GET')).t.slice(0,400));
