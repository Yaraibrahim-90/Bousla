import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3317';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
// timings
for (const [name,path] of [['النهاردة','/app'],['الجزء','/app/day/'+ids.task]]) {
  const docs=[];
  for (let i=0;i<5;i++){ const t0=Date.now(); await p.goto(B+path,{waitUntil:'domcontentloaded',timeout:60000}); docs.push(Date.now()-t0); }
  docs.sort((a,b)=>a-b); console.log(name,'median',docs[2]+'ms','|',docs.join(','));
}
// item 23 contrast proof: admin types three ideas, choose one, reload, shoot, clear
await p.goto(B+`/admin/stage/${ids.stage}`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
const fill=async(i,t,r,s)=>{await p.fill(`input[name="idea${i}_title"]`,t);await p.fill(`textarea[name="idea${i}_requirement"]`,r);await p.fill(`textarea[name="idea${i}_steps"]`,s);};
await fill(1,'تنضيف شيت المبيعات','نظّف الشيت من التكرارات والخلايا الفاضية','شيل التكرارات\nاملأ الخلايا الفاضية');
await fill(2,'Pivot لأعلى ٥ منتجات','اعمل Pivot Table يجاوب على سؤال واحد','اختار السؤال\nاعمل الجدول');
await fill(3,'رسمة للمبيعات','ارسم رسمة بتوضح المبيعات على الشهور','حضّر البيانات\nاعمل الرسمة');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]'); await p.waitForTimeout(3000);
await p.goto(B+`/app/stage/${ids.stage}/submit`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.click('text=Pivot لأعلى ٥ منتجات'); await p.waitForTimeout(800);
await p.click('text=اختار المشروع ده'); await p.waitForTimeout(3000);
await p.goto(B+`/app/stage/${ids.stage}/submit`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/i23-chosen-fixed.png',fullPage:true});
console.log('chosen dark card:', await p.locator('.lng-panel--chosen').count(), '| choice rows:', JSON.stringify(await rest(`project_choices?stage_id=eq.${ids.stage}&select=idea_index`,'GET')));
await b.close();
