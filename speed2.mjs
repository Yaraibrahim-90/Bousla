import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3350';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p2 = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p2.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p2.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p2.fill('input[name="password"]',pass);
await p2.click('button:has-text("دخول")'); await p2.waitForTimeout(5000);
const speed=['/app/today','/app/tracks','/app/tracks?tab=courses','/app/me/plan','/app/me/courses','/app/community','/app/languages','/app/day/34a7df6f-5032-4903-b00a-04bfedb581cb','/admin/tracks','/admin/community'];
for (const r of speed){
  await p2.goto(B+r,{waitUntil:'load'});
  const nav = await p2.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0]; return n?{ttfb:Math.round(n.responseStart), dcl:Math.round(n.domContentLoadedEventEnd)}:null;});
  console.log(r.padEnd(46), 'ttfb', nav.ttfb+'ms', 'dcl', nav.dcl+'ms');
}
// pages must still be right, not just fast
for (const r of ['/app/tracks','/app/community','/admin/tracks','/app/me/plan']){
  await p2.goto(B+r,{waitUntil:'domcontentloaded'}); await p2.waitForTimeout(1500);
  const t=(await p2.innerText('body')).replace(/\s+/g,' ');
  console.log('CHECK', r, t.slice(0,90));
}
await b.close();
