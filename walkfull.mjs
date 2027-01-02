import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3344';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK;
const CID=process.env.CID;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
const shot=async(n)=>p.screenshot({path:`/workspace/shots/j-${n}.png`, fullPage:true});
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);

// 1 tab
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200); await shot('1-tab');
// 2 course page with its sources
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200); await shot('2-sources');
// 3 start the first source
const startBtn = p.locator('text=ابدأ بالمصدر ده');
if (await startBtn.count()) { await startBtn.first().click(); } else { await p.locator('text=كمل').first().click(); } await p.waitForTimeout(4500); await shot('3-plan');
console.log('3 plan url', p.url());
// 4 course page after start: locked boxes
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200); await shot('4-locked');
// 5 admin types two questions
await p.goto(B+'/admin/courses/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.fill('input[name="q1_prompt"]','إيه أول خطوة في تحليل البيانات؟');
await p.fill('input[name="q1_opt1"]','تنضيف البيانات');
await p.fill('input[name="q1_opt2"]','رسم الرسومات');
await p.selectOption('select[name="q1_correct"]','0');
await p.fill('input[name="q2_prompt"]','Pivot Table بتعمل إيه؟');
await p.fill('input[name="q2_opt1"]','بتلخص البيانات');
await p.fill('input[name="q2_opt2"]','بتمسح الصفوف');
await p.selectOption('select[name="q2_correct"]','0');
await p.click('form:has(input[name="q1_prompt"]) button[type="submit"]'); await p.waitForTimeout(3500);
console.log('5 saved:', (await txt()).includes('الأسئلة اتحفظت'), JSON.stringify(await rest(`courses?id=eq.${CID}&select=questions`,'GET')).slice(0,160));
await shot('5-questions-admin');
// 6 finish every course day, then the boxes unlock
const enr = await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
await rest(`course_tasks?course_enrollment_id=eq.${enr[0].id}`,'PATCH',{status:'done'});
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200); await shot('6-unlocked');
console.log('6 unlocked:', (await txt()).includes('افتح الأسئلة'));
// 7 the questions
await p.click('text=افتح الأسئلة'); await p.waitForTimeout(3000); await shot('7-quiz');
await p.locator('button:has-text("تنضيف البيانات")').click(); await p.waitForTimeout(2500);
console.log('7 after answer:', (await txt()).includes('صح'));
await p.locator('button:has-text("السؤال اللي بعده")').click(); await p.waitForTimeout(1500);
await p.locator('button:has-text("بتلخص البيانات")').click(); await p.waitForTimeout(2500); await shot('8-quiz-done');
console.log('8 score text:', (await txt()).match(/[٠-٩]+ من [٠-٩]+/)?.[0]);
// 9 the project
const projLink = p.locator('a:has-text("مشروع الكورس")');
if (await projLink.count()) { await projLink.last().click(); } else { await p.goto(B+'/app/course/'+CID+'/project',{waitUntil:'domcontentloaded'}); }
await p.waitForTimeout(3000);
await p.fill('#cp-url','https://github.com/example/course-project');
await p.fill('#cp-note','نظفت الشيت وعملت Pivot');
await p.click('form:has(#cp-url) button[type="submit"]'); await p.waitForTimeout(4000); await shot('9-project-sent');
console.log('9 project:', (await txt()).includes('مشروعك وصل'), JSON.stringify(await rest(`course_enrollments?course_id=eq.${CID}&select=project_url,project_status`,'GET')));
await b.close();
