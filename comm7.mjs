import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'}}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
for (const [title, task] of [['تحدي ٣٠ يوم Python','ساعة واحدة في اليوم — مشروع صغير كل أسبوع'],['تحدي المراجعة النهائية','مراجعة صفحة كل يوم قبل الامتحان']]) {
  await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2200);
  await p.fill('input[name="title_ar"]', title);
  await p.fill('input[name="daily_task_ar"]', task);
  await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
}
await rest('challenge_members?user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2400);
await p.screenshot({path:'/workspace/shots/cm39.png', fullPage:true});
const h=await p.content();
console.log('39', /لسه مش في تحدي/.test(h), 'cards', (h.match(/cmt-join__card/g)||[]).length, 'lb empty', /لوحة المتصدرين فاضية/.test(h));
await p.goto(B+'/app/community/join',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/cm40.png', fullPage:true});
console.log('40 cards', ((await p.content()).match(/cmt-join__card/g)||[]).length);
await b.close();
