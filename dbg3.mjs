import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,j:await r.json().catch(()=>null)};};
const ch = await rest('challenges','POST',{title_ar:'probe',created_by:'3bdb13d6-19e7-46a9-8407-763d43b29a3c',days:30,starts_at:'2027-01-01'});
console.log('create', ch.s, JSON.stringify(ch.j).slice(0,200));
const cid = ch.j?.[0]?.id;
if(cid){
  const jm = await rest('challenge_members','POST',{challenge_id:cid,user_id:'3bdb13d6-19e7-46a9-8407-763d43b29a3c'}); console.log('join member', jm.s, JSON.stringify(jm.j).slice(0,200));
  const ci = await rest('challenge_checkins','POST',{challenge_id:cid,user_id:'3bdb13d6-19e7-46a9-8407-763d43b29a3c',day_on:'2027-01-01'});
  console.log('checkin insert', ci.s, JSON.stringify(ci.j).slice(0,300));
  console.log('read back', JSON.stringify(await rest(`challenge_checkins?challenge_id=eq.${cid}&select=day_on`,'GET')));
  await rest(`challenges?id=eq.${cid}`,'DELETE');
}
