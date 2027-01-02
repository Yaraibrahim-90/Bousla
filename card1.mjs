import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co';
const K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3349';
const SRCMIN='a08674ee-6dce-40c0-b944-bb748e172029';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const TOK=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const ins=await rest('courses','POST',{title_ar:'كورس تجربة الكارت',summary_ar:'تجربة',level:'مبتدئ'});
const CID=ins.j[0].id;
await rest('course_sources','POST',{course_id:CID,source_id:SRCMIN,sort:1});
const ins2=await rest('courses','POST',{title_ar:'كورس تاني',summary_ar:'تجربة',level:'متوسط'});
const CID2=ins2.j[0].id;
await rest('course_sources','POST',{course_id:CID2,source_id:SRCMIN,sort:1});

const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/g1-two-cards-phone.png', fullPage:true});
const w2 = await p.evaluate(()=>[...document.querySelectorAll('.ccard')].map(e=>Math.round(e.getBoundingClientRect().width)));
console.log('two cards widths:', JSON.stringify(w2));
await rest(`courses?id=eq.${CID2}`,'DELETE');
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/g2-lone-card-phone.png', fullPage:true});
const w1 = await p.evaluate(()=>[...document.querySelectorAll('.ccard')].map(e=>Math.round(e.getBoundingClientRect().width)));
const cov = await p.evaluate(()=>{const c=document.querySelector('.ccard__cover'); const r=c?c.getBoundingClientRect():null; return r?{w:Math.round(r.width),h:Math.round(r.height)}:null;});
console.log('lone card width:', JSON.stringify(w1), 'cover:', JSON.stringify(cov));
// a couple of phone screens for the polish pass
for (const [r,name] of [['/app/today','g3-today-phone'],['/app/me/plan','g4-plan-phone'],['/app/day/34a7df6f-5032-4903-b00a-04bfedb581cb','g5-stageday-phone']]){
  await p.goto(B+r,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  console.log(name, 'overflow', ov);
  await p.screenshot({path:'/workspace/shots/'+name+'.png', fullPage:true});
}
await rest(`courses?id=eq.${CID}`,'DELETE');
console.log('cleanup:', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
