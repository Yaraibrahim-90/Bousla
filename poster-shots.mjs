import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3362';
const {cid}=JSON.parse(fs.readFileSync('/tmp/poster-ids.json','utf8'));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const ctx = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true});
const p = await ctx.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
for (const [url,tag] of [['/app','p-today'],['/app/me/plan','p-plan'],[`/app/community/challenge/${cid}`,'p-chal']]) {
  await p.goto(B+url,{waitUntil:'load'}); await p.waitForTimeout(1800);
  const m = await p.evaluate(()=>({docW:document.documentElement.scrollWidth,winW:window.innerWidth}));
  console.log(tag, JSON.stringify(m));
  await p.screenshot({path:`/workspace/shots/${tag}.png`});
}
await b.close();
