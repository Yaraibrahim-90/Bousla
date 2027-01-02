import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const HER='3bdb13d6-19e7-46a9-8407-763d43b29a3c';
const {cid,gid,ids}=JSON.parse(fs.readFileSync('/tmp/poster-ids.json','utf8'));
const tk=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=async(p,m)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'}});return {s:r.status,t:await r.text()};};
for (const uid of Object.values(ids)) {
  if (!uid) continue;
  console.log('del member', uid, (await rest(`challenge_members?challenge_id=eq.${cid}&user_id=eq.${uid}`,'DELETE')).s);
  console.log('del checkins', uid, (await rest(`challenge_checkins?challenge_id=eq.${cid}&user_id=eq.${uid}`,'DELETE')).s);
  console.log('del posts', uid, (await rest(`group_posts?group_id=eq.${gid}&user_id=eq.${uid}`,'DELETE')).s);
  console.log('del gmember', uid, (await rest(`group_members?group_id=eq.${gid}&user_id=eq.${uid}`,'DELETE')).s);
}
console.log('left members', (await rest(`challenge_members?challenge_id=eq.${cid}&select=user_id`,'GET')).t);
console.log('left checkins', (await rest(`challenge_checkins?challenge_id=eq.${cid}&select=user_id,day_on,note_ar`,'GET')).t.slice(0,400));
console.log('left posts', (await rest(`group_posts?group_id=eq.${gid}&select=user_id,body`,'GET')).t.slice(0,300));
