import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3326';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
// 1) admin publishes a course with one source
await p.goto(B+'/admin/courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.fill('#c-title','كورس تجربة');
await p.fill('#c-summary','تجربة مؤقتة');
await p.fill('#c-level','مبتدئ');
const opts = await p.$$eval('#c-sources option', e=>e.map(o=>o.value));
if (opts.length) await p.selectOption('#c-sources', [opts[0]]);
await p.click('form:has(#c-title) button[type="submit"]'); await p.waitForTimeout(4000);
console.log('1) admin create ->', p.url(), '| notice:', (await txt()).includes('الكورس اتنشر'), '| listed:', (await txt()).includes('كورس تجربة'));
// 2) it shows under تقني → كورسات
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
console.log('2) tab كورسات shows it:', (await txt()).includes('كورس تجربة'), '| tabs visible:', (await txt()).includes('المسارات') && (await txt()).includes('كورسات'));
await p.screenshot({path:'/workspace/shots/i15-tab.png',fullPage:true});
const courses = await rest(`courses?select=id,title_ar&title_ar=eq.${encodeURIComponent('كورس تجربة')}`,'GET');
const courseId = courses[0]?.id;
// 3) open the course and start its source
await p.goto(B+'/app/course/'+courseId,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
console.log('3) course page has start button:', (await txt()).includes('ابدأ بالمصدر ده'));
await p.screenshot({path:'/workspace/shots/i15-course.png',fullPage:true});
await p.click('text=ابدأ بالمصدر ده'); await p.waitForTimeout(4500);
console.log('4) after start ->', p.url(), '| days:', (await txt()).match(/يوم \d+|يوم [٠-٩]+/g)?.slice(0,3), '| body:', (await txt()).slice(180,420));
await p.screenshot({path:'/workspace/shots/i15-plan.png',fullPage:true});
await b.close();
