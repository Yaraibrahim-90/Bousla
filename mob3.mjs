import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co';
const K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3348';
const SRCMIN='a08674ee-6dce-40c0-b944-bb748e172029';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const TOK=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const ins=await rest('courses','POST',{title_ar:'كورس تجربة الموبايل',summary_ar:'تجربة',level:'مبتدئ'});
const CID=ins.j[0].id;
await rest('course_sources','POST',{course_id:CID,source_id:SRCMIN,sort:1});
await rest(`courses?id=eq.${CID}`,'PATCH',{questions:[{q:'سؤال تجربة؟',options:['أ','ب','ج','د'],correct:0}]});

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const ctx = await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
const p = await ctx.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.locator('text=ابدأ بالمصدر ده').first().click(); await p.waitForTimeout(4500);
const enr=await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
const EID=enr.j[0].id;
const tasks=await rest(`course_tasks?course_enrollment_id=eq.${EID}&select=id,day_index&order=day_index`,'GET');
await rest(`course_tasks?course_enrollment_id=eq.${EID}`,'PATCH',{status:'done'});

const routes=['/app/tracks?tab=courses','/app/me/courses','/app/course/'+CID,'/app/course/'+CID+'/plan',
  '/app/course/'+CID+'/day/'+tasks.j[0].id,'/app/course/'+CID+'/quiz','/app/course/'+CID+'/project','/admin/courses','/admin/courses/'+CID];
for (const r of routes){
  await p.goto(B+r,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
  const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth,
    wide:[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,3).map(e=>e.className&&String(e.className).slice(0,40))}));
  console.log(r, m.sw-m.cw>0?('OVERFLOW '+(m.sw-m.cw)+'px '+JSON.stringify(m.wide)):'ok');
}
// two representative phone shots
await p.goto(B+'/app/course/'+CID+'/quiz',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.screenshot({path:'/workspace/shots/f7-quiz-phone.png', fullPage:true});
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/f8-cards-phone.png', fullPage:true});
await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('cleanup:', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
