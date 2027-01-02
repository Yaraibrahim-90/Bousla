import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3362';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const ctx = await b.newContext({viewport:{width:1110,height:697}});
const p2 = await ctx.newPage();
await p2.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p2.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p2.fill('input[name="password"]',pass);
await p2.click('button:has-text("دخول")'); await p2.waitForTimeout(5000);
const routes=['/app/tracks','/app/tracks?tab=courses','/app/me/courses','/plan/03b88973-7e45-431d-a664-015196451e1e','/admin/tracks','/app/me'];
const res={};
for (let round=0; round<3; round++){
  for (const r of routes){
    await p2.goto(B+r,{waitUntil:'load'});
    const t=await p2.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0]; return n?Math.round(n.responseStart):-1;});
    (res[r]=res[r]||[]).push(t);
    if (r==='/login') { await p2.goto(B+'/app/today',{waitUntil:'domcontentloaded'}); await p2.waitForTimeout(800); }
  }
}
for (const r of routes){ const a=res[r].slice().sort((x,y)=>x-y); console.log(r.padEnd(30),'ttfb runs',JSON.stringify(res[r]),'median',a[1]+'ms'); }
await b.close();
