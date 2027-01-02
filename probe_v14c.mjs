import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const r = await fetch(`${SB}/rest/v1/groups?select=id,kind,join_mode,write_mode,rules_ar&limit=1`,{headers:{apikey:K,Authorization:`Bearer ${tk.access_token}`}});
console.log('v14c', r.status, (await r.text()).slice(0,200));
