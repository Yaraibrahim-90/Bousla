import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'}}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
for (const [name, about] of [['مذاكرة تحليل البيانات','بنذاكر تحليل البيانات مع بعض، بنسأل ونراجع كل يوم بالليل.'],['مجموعة البايثون','بنتدرب على بايثون ونحل مسائل مع بعض.']]) {
  await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(1900);
  await p.fill('input[name="name_ar"]', name);
  await p.fill('textarea[name="about_ar"]', about);
  await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3000);
  if (name.startsWith('مذاكرة')) {
    await p.locator('textarea[name="body"]').fill('حد عنده فكرة ازاي نطبق pivot table على الداتا؟');
    await p.locator('form:has(textarea[name="body"]) button:has-text("إبعت")').first().click(); await p.waitForTimeout(2800);
  }
}
await p.goto(B+'/app/community?tab=groups',{waitUntil:'load'}); await p.waitForTimeout(2300);
await p.screenshot({path:'/workspace/shots/gl1.png', fullPage:true});
const h=await p.content();
console.log('list cards', (h.match(/cmt-join__card/g)||[]).length, 'lastActivity', /آخر نشاط/.test(h), 'createBtn', /اعمل مجموعة/.test(h));
const del = await rest('groups?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
console.log('deleted', del.s, 'left', JSON.stringify((await rest('groups?select=id','GET')).j));
await b.close();
