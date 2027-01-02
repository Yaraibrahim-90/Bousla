import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3354';
const SRC='a08674ee-6dce-40c0-b944-bb748e172029';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
await rest(`courses?title_ar=eq.${encodeURIComponent('Excel من الصفر')}`,'DELETE');
await rest(`courses?title_ar=eq.${encodeURIComponent('كورس تاني')}`,'DELETE');
const ins=await rest('courses','POST',{title_ar:'Excel من الصفر',summary_ar:'كورس واحد يوديك من أول الشيت لحد تحليل البيانات.',level:'مبتدئ'});
const CID=ins.j[0].id;
await rest('course_sources','POST',{course_id:CID,source_id:SRC,sort:1});
await rest(`courses?id=eq.${CID}`,'PATCH',{questions:[{q:'إيه أول خطوة في تحليل البيانات؟',options:['تنضيف البيانات','رسم الرسومات','حذف الصفوف','تلوين الخلايا'],correct:0},{q:'Pivot Table بتعمل إيه؟',options:['بتلخص البيانات','بتمسح الصفوف','بتطبع الشيت','بتغير الألوان'],correct:0}]});

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
// course page before starting
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/k1-course-page.png', fullPage:true});
const t1=await txt(); console.log('STRINGS', ['كمل بالمصدر دا','غيّر المصادر','أجزاء الكورس','أسئلة الكورس','مشروع الكورس','أجزاء المرحلة','أسئلة المرحلة'].map(x=>x+'='+t1.includes(x)).join(' '));
// the sources list page
await p.locator('a:has-text("غيّر المصادر")').first().click(); await p.waitForTimeout(2200);
console.log('sources url', p.url());
await p.screenshot({path:'/workspace/shots/k2-course-sources.png', fullPage:true});
// start it, then the same page with everything open
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
await p.locator('.stg-src').first().click(); await p.waitForTimeout(400);
await p.locator('button:has-text("كمل بالمصدر دا")').first().click(); await p.waitForTimeout(4000);
console.log('after start', p.url());
const enr=await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
await rest(`course_tasks?course_enrollment_id=eq.${enr.j[0].id}`,'PATCH',{status:'done'});
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/k3-course-open.png', fullPage:true});
const t3=await txt(); console.log('unlocked:', t3.includes('ابدأ'), t3.includes('سلّم'));
// the stage page from the same build, for the side by side
await p.goto(B+'/app/stage/03b88973-7e45-431d-a664-015196451e1e',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/k4-stage-page.png', fullPage:true});
// phone: two square cards, and a lone one at the same size
const p2 = await (await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})).newPage();
await p2.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p2.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p2.fill('input[name="password"]',pass);
await p2.click('button:has-text("دخول")'); await p2.waitForTimeout(5000);
await p2.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p2.waitForTimeout(2200);
await p2.screenshot({path:'/workspace/shots/k5-lone-card-phone.png', fullPage:true});
const m1=await p2.evaluate(()=>[...document.querySelectorAll('.ccard')].map(e=>{const r=e.getBoundingClientRect(); return Math.round(r.width)+'x'+Math.round(r.height);}));
console.log('lone card size', JSON.stringify(m1));
const ins2=await rest('courses','POST',{title_ar:'كورس تاني',summary_ar:'تجربة',level:'متوسط'});
await rest('course_sources','POST',{course_id:ins2.j[0].id,source_id:SRC,sort:1});
await p2.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p2.waitForTimeout(2200);
const m2=await p2.evaluate(()=>[...document.querySelectorAll('.ccard')].map(e=>{const r=e.getBoundingClientRect(); return Math.round(r.width)+'x'+Math.round(r.height);}));
console.log('two card sizes', JSON.stringify(m2));
await p2.screenshot({path:'/workspace/shots/k6-two-cards-phone.png', fullPage:true});
await rest(`courses?id=eq.${ins2.j[0].id}`,'DELETE');
await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('cleanup', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
