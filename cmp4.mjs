import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3359';
const SRC='a08674ee-6dce-40c0-b944-bb748e172029';
const STAGE='03b88973-7e45-431d-a664-015196451e1e';
const STAGEDAY='34a7df6f-5032-4903-b00a-04bfedb581cb';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
await rest(`courses?title_ar=eq.${encodeURIComponent('Excel من الصفر')}`,'DELETE');
const ins=await rest('courses','POST',{title_ar:'Excel من الصفر',summary_ar:'كورس واحد يوديك من أول الشيت لحد تحليل البيانات.',level:'مبتدئ'});
const CID=ins.j[0].id;
await rest('course_sources','POST',{course_id:CID,source_id:SRC,sort:1});

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);

// stage sources page + stage day, from this build
await p.goto(B+`/app/stage/${STAGE}/sources`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/n1-stage-sources.png', fullPage:true});
await p.goto(B+`/app/day/${STAGEDAY}`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/n2-stage-day.png', fullPage:true});

// the course: start it, then its sources page and its day
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.locator('button:has-text("كمل بالمصدر دا")').first().click(); await p.waitForTimeout(3000);
await p.locator('button:has-text("جّهز خطتي")').first().click(); await p.waitForTimeout(4000);
await p.goto(B+'/app/course/'+CID+'/sources',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/n3-course-sources.png', fullPage:true});
const enr=await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
const tasks=await rest(`course_tasks?course_enrollment_id=eq.${enr.j[0].id}&select=id,day_index,scheduled_for,minutes&order=day_index`,'GET');
await p.goto(B+`/app/course/${CID}/day/${tasks.j[0].id}`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/n4-course-day.png', fullPage:true});
console.log('course days', tasks.j.length, 'first scheduled', tasks.j[0].scheduled_for, 'minutes', tasks.j[0].minutes);
await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('cleanup', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
