import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3345';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK, CID=process.env.CID;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
// start the course from its single source
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.locator('text=ابدأ بالمصدر ده').first().click(); await p.waitForTimeout(4500);
console.log('plan:', p.url());
// open day 2 from the plan: the plan rows are not links yet, so go by the task id
const enr = await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
const tasks = await rest(`course_tasks?course_enrollment_id=eq.${enr[0].id}&select=id,day_index&order=day_index`,'GET');
console.log('days:', tasks.length);
await p.goto(B+`/app/course/${CID}/day/${tasks[1].id}`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
console.log('day2 iframe:', JSON.stringify(await p.$$eval('iframe', e=>e.map(x=>x.getAttribute('src')))));
await p.screenshot({path:'/workspace/shots/k-day2.png',fullPage:true});
await p.click('text=خلصت اليوم ده'); await p.waitForTimeout(4000);
console.log('after done url:', p.url(), '|', (await txt()).slice(120,260));
await p.screenshot({path:'/workspace/shots/k-day-done.png',fullPage:true});
// admin labels
await p.goto(B+'/admin/courses/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log('labels per card:', await p.evaluate(()=>[...document.querySelectorAll('.me-card')].map(c=>c.querySelectorAll('label').length)));
await p.screenshot({path:'/workspace/shots/k-admin-questions.png',fullPage:true});
await b.close();
