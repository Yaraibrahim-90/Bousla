import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3323';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
const url = B+'/plan/'+ids.stage;
await p.goto(url,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
console.log('saved days now:', await p.locator('input[name="study_days"]').inputValue());
// turn the missing weekday back on so all seven are kept again
const btns = p.locator('.wiz__days button');
const n = await btns.count();
for (let i=0;i<n;i++){ const cls = await btns.nth(i).getAttribute('class'); if (cls && !/on|active|picked/.test(cls)) { console.log('re-enabling button', i, cls); await btns.nth(i).click(); await p.waitForTimeout(300); } }
console.log('before save:', await p.locator('input[name="study_days"]').inputValue());
await p.click('form:has(input[name="study_days"]) button[type="submit"]'); await p.waitForTimeout(5000);
console.log('profile:', JSON.stringify(await rest(`profiles?id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c&select=daily_minutes,days_per_week,study_days`,'GET')));
const tasks = await rest(`day_tasks?enrollment_id=eq.04f34b8c-5bb0-4c06-ac0a-45038c5bdcdf&select=id,day_index,status,done_at&order=day_index`,'GET');
console.log('tasks:', tasks.length, '| done:', tasks.filter(t=>t.status==='done').length, '| day1 id:', tasks[0]?.id, tasks[0]?.status);
await p.goto(url,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log('after reload saved days:', await p.locator('input[name="study_days"]').inputValue());
await p.screenshot({path:'/workspace/shots/i21-restored.png',fullPage:true});
await b.close();
