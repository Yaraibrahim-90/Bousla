import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,j:await r.json().catch(()=>null)};};
console.log('checkins', JSON.stringify(await rest('challenge_checkins?select=challenge_id,user_id,day_on&order=day_on.desc&limit=5','GET')));
console.log('insert probe', JSON.stringify(await rest('challenge_checkins','POST',{challenge_id:'00000000-0000-0000-0000-000000000000',user_id:'3bdb13d6-19e7-46a9-8407-763d43b29a3c',day_on:'2027-01-01'})));
