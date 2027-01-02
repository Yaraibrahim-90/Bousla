import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co';
const K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3348';
const SRCMIN='a08674ee-6dce-40c0-b944-bb748e172029'; // 22-part course source

const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const TOK = tk.access_token;
if(!TOK){ console.log('LOGIN FAIL', JSON.stringify(tk).slice(0,300)); process.exit(1); }
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));

// probe columns then create a temp course
const probe = await rest('courses?select=*&limit=1','GET');
console.log('probe courses:', probe.s, probe.j && probe.j[0] ? Object.keys(probe.j[0]).join(',') : JSON.stringify(probe.j).slice(0,200));
const ins = await rest('courses','POST',{title_ar:'كورس تجربة اليوم',summary_ar:'تجربة صفحة اليوم',level:'مبتدئ'});
console.log('create course:', ins.s, JSON.stringify(ins.j).slice(0,200));
const CID = ins.j && ins.j[0] && ins.j[0].id;
if(!CID){ console.log('NO COURSE ID'); process.exit(1); }
const src = await rest('course_sources','POST',{course_id:CID,source_id:SRCMIN,sort:1});
console.log('attach source:', src.s, JSON.stringify(src.j).slice(0,200));

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);

// start the source -> plan
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
await p.locator('text=ابدأ بالمصدر ده').first().click(); await p.waitForTimeout(4500);
console.log('plan url:', p.url());
await p.screenshot({path:'/workspace/shots/f1-plan.png', fullPage:true});
const planRows = await p.locator('a:has-text("افتح")').count();
console.log('plan rows with افتح:', planRows, '| has خلص:', (await txt()).includes('خلص'));

// open day 2 by clicking its row
const row = p.locator('a:has-text("افتح")').nth(1);
await row.click(); await p.waitForTimeout(3000);
console.log('day url:', p.url());
await p.screenshot({path:'/workspace/shots/f2-day.png', fullPage:true});
const m = await p.evaluate(()=>{
  const f=document.querySelector('.player__frame'); const main=document.querySelector('.shell__main')||document.body;
  const fr=f?f.getBoundingClientRect():null; const mr=main.getBoundingClientRect();
  const cap=document.querySelector('.player__caption');
  return {frame: fr?{w:Math.round(fr.width),h:Math.round(fr.height)}:null, main:{w:Math.round(mr.width)},
    ratio: fr?(fr.width/fr.height).toFixed(3):null, caption: cap?cap.innerText.replace(/\s+/g,' '):null,
    bodyH: document.body.scrollHeight};
});
console.log('player measure:', JSON.stringify(m));

// finish this day -> should jump to the NEXT day
const before = p.url();
const btn = p.locator('button:has-text("خلصت اليوم ده")');
console.log('finish button count:', await btn.count());
await btn.first().click(); await p.waitForTimeout(4000);
console.log('after finish url:', p.url(), '| changed:', p.url()!==before);
await p.screenshot({path:'/workspace/shots/f3-day-after.png', fullPage:true});
const enr0 = await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
const done = await rest(`course_tasks?course_enrollment_id=eq.${enr0.j[0].id}&select=day_index,status&order=day_index`,'GET');
console.log('tasks after one done:', JSON.stringify(done.j));

// unlock everything, then the course page with questions + project open
const enr = await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET');
const EID = enr.j && enr.j[0] && enr.j[0].id;
await rest(`course_tasks?course_enrollment_id=eq.${EID}`,'PATCH',{status:'done'});
// give it two questions so the questions box shows a count
await rest(`courses?id=eq.${CID}`,'PATCH',{questions:[
  {q:'إيه أول خطوة في تحليل البيانات؟',options:['تنضيف البيانات','رسم الرسومات','حذف الصفوف','تلوين الخلايا'],correct:0},
  {q:'Pivot Table بتعمل إيه؟',options:['بتلخص البيانات','بتمسح الصفوف','بتطبع الشيت','بتغير الألوان'],correct:0}]});
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/f4-course-open.png', fullPage:true});
console.log('course page unlocked:', (await txt()).includes('افتح الأسئلة'), (await txt()).includes('مشروع الكورس'));

// cleanup
const del = await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('delete course:', del.s);
console.log('left courses:', JSON.stringify((await rest('courses?select=id','GET')).j));
console.log('left enrollments:', JSON.stringify((await rest(`course_enrollments?course_id=eq.${CID}&select=id`,'GET')).j));
await b.close();
