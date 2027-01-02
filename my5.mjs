import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362', SRC='a08674ee-6dce-40c0-b944-bb748e172029';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
async function make(minutes){
  await rest(`courses?title_ar=eq.${encodeURIComponent('Excel من الصفر')}`,'DELETE');
  const ins=await rest('courses','POST',{title_ar:'Excel من الصفر',summary_ar:'كورس واحد يوديك من أول الشيت لحد تحليل البيانات.',level:'مبتدئ'});
  const CID=ins.j[0].id;
  await rest('course_sources','POST',{course_id:CID,source_id:SRC,sort:1});
  await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1600);
  await p.locator('button:has-text("كمل بالمصدر دا")').first().click(); await p.waitForTimeout(2500);
  await p.locator(`.wiz-opt:has-text("${minutes === 30 ? '٣٠' : minutes === 120 ? '١٢٠' : '٦٠'}")`).first().click(); await p.waitForTimeout(400);
  await p.locator('button:has-text("جّهز خطتي")').first().click(); await p.waitForTimeout(4000);
  return CID;
}
const CID = await make(60);
console.log('URL', p.url());
const html = await p.content();
const dates = [...html.matchAll(/rdy-plan__date-num">([^<]*)</g)].map(m=>m[1]);
console.log('day date labels', JSON.stringify(dates));
console.log('has edit button', /عدّل الخطة/.test(html), 'lastDayTile', (html.match(/آخر يوم في الكورس[\s\S]{0,400}?<b>([^<]*)</)||[])[1]);
await p.screenshot({path:'/workspace/shots/my3-plan-60.png', fullPage:true});
await p.goto(B+'/app/me',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/my1-my.png', fullPage:true});
await p.goto(B+'/app/me/progress',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/my2-progress.png', fullPage:true});
await p.goto(B+'/app/me/plan',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
const shtml = await p.content();
console.log('stage plan edit button', /عدّل الخطة/.test(shtml), 'stage dates', JSON.stringify([...shtml.matchAll(/rdy-plan__date-num">([^<]*)</g)].map(m=>m[1])));
await p.screenshot({path:'/workspace/shots/my6-stage-plan.png', fullPage:true});
for (const [m,tag] of [[30,'my4-plan-30'],[120,'my5-plan-120']]) {
  const c = await make(m);
  await p.screenshot({path:`/workspace/shots/${tag}.png`, fullPage:true});
  await rest(`courses?id=eq.${c}`,'DELETE');
}
console.log('cleanup', JSON.stringify((await rest('courses?select=id','GET')).j));
await b.close();
