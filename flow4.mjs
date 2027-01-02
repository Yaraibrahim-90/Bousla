import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3355';
const SRC='a08674ee-6dce-40c0-b944-bb748e172029';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
await rest(`courses?title_ar=eq.${encodeURIComponent('Excel من الصفر')}`,'DELETE');
const ins=await rest('courses','POST',{title_ar:'Excel من الصفر',summary_ar:'كورس واحد يوديك من أول الشيت لحد تحليل البيانات.',level:'مبتدئ'});
const CID=ins.j[0].id;
await rest('course_sources','POST',{course_id:CID,source_id:SRC,sort:1});
await rest(`courses?id=eq.${CID}`,'PATCH',{questions:[{q:'إيه أول خطوة في تحليل البيانات؟',options:['تنضيف البيانات','رسم الرسومات','حذف الصفوف','تلوين الخلايا'],correct:0},{q:'Pivot Table بتعمل إيه؟',options:['بتلخص البيانات','بتمسح الصفوف','بتطبع الشيت','بتغير الألوان'],correct:0}]});

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);

// 1 the sources page
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.locator('a:has-text("غيّر المصادر")').first().click(); await p.waitForTimeout(2200);
console.log('1', p.url());
await p.screenshot({path:'/workspace/shots/m1-sources.png', fullPage:true});

// 2 «كمل بالمصدر دا» -> the time page
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.locator('button:has-text("كمل بالمصدر دا")').first().click(); await p.waitForTimeout(3500);
console.log('2', p.url());
await p.screenshot({path:'/workspace/shots/m2-time.png', fullPage:true});

// 3 «جّهز خطتي» -> the plan
const go = p.locator('button:has-text("جّهز خطتي")');
console.log('time page has جّهز خطتي:', await go.count());
await go.first().click(); await p.waitForTimeout(4000);
console.log('3', p.url());
await p.screenshot({path:'/workspace/shots/m3-plan.png', fullPage:true});

// 4 open the first day
const firstDay = p.locator('.rdy-sess').first();
console.log('plan sessions:', await p.locator('.rdy-sess').count());
await firstDay.click(); await p.waitForTimeout(3000);
console.log('4', p.url());
await p.screenshot({path:'/workspace/shots/m4-day1.png', fullPage:true});

const enr=await rest(`course_enrollments?course_id=eq.${CID}&select=id,daily_minutes`,'GET');
const tasks=await rest(`course_tasks?course_enrollment_id=eq.${enr.j[0].id}&select=day_index,minutes,status&order=day_index`,'GET');
console.log('enrollment', JSON.stringify(enr.j), 'days', tasks.j.length, 'first', JSON.stringify(tasks.j[0]));
await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('cleanup', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
