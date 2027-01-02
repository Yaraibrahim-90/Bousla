import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const r=await fetch(`${SB}/rest/v1/page_views?select=path,created_at&order=created_at.desc&limit=8`,{headers:{apikey:K,Authorization:`Bearer ${T}`}});
const j=await r.json();
console.log(j.map(x=>x.created_at.slice(11,19)+' '+x.path).join('\n'));
console.log('now', new Date().toISOString().slice(11,19));
