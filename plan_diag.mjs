import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3349';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/app/me/plan',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
const d = await p.evaluate(()=>{
  const de=document.documentElement, body=document.body;
  const el=document.querySelector('.rdy-plan__day');
  const chain=[]; let n=el;
  while(n && n!==document.documentElement){ const s=getComputedStyle(n); chain.push({tag:n.tagName, cls:String(n.className).slice(0,28), ov:s.overflow, h:Math.round(n.getBoundingClientRect().height), sh:n.scrollHeight}); n=n.parentElement; }
  window.scrollTo(0, 99999);
  const after = el? el.getBoundingClientRect().bottom : null;
  return {docSH:de.scrollHeight, docCH:de.clientHeight, bodySH:body.scrollHeight, scrollY:window.scrollY, lastBottomAfterScroll: after?Math.round(after):null, chain:chain.slice(0,8)};
});
console.log(JSON.stringify(d,null,1));
await b.close();
