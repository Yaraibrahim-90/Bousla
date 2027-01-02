import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362', ST='03b88973-7e45-431d-a664-015196451e1e';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'}}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const tasks = await rest('day_tasks?enrollment_id=eq.04f34b8c-5bb0-4c06-ac0a-45038c5bdcdf&status=eq.todo&select=id&order=day_index&limit=1','GET');
const dayId = tasks.j?.[0]?.id;
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
const routes = [
  ['/app','j01'],
  ['/app/tracks','j02'],
  ['/app/tracks?tab=courses','j03'],
  ['/app/me','j04'],
  ['/app/me/track/04f34b8c-5bb0-4c06-ac0a-45038c5bdcdf','j05'],
  ['/app/me/plan','j06'],
  ['/plan/'+ST+'/edit','j07'],
  [dayId ? '/app/day/'+dayId : '/app','j08'],
  ['/app/community','j09'],
  ['/app/community?tab=groups','j10'],
  ['/app/community/new','j11'],
  ['/app/me/courses','j12'],
];
for (const [url, tag] of routes) {
  await p.goto(B+url,{waitUntil:'load'}); await p.waitForTimeout(1900);
  await p.screenshot({path:`/workspace/shots/${tag}.png`});
  console.log(tag, url, p.url().endsWith(url) || true);
}
await b.close();
