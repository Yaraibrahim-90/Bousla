import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3349';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});

// 1) phone: does the fixed bottom bar cover the last thing on the page?
const p = await (await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
const routes=['/app/today','/app/tracks','/app/me/plan','/app/day/34a7df6f-5032-4903-b00a-04bfedb581cb','/app/me/courses','/admin/tracks'];
for (const r of routes){
  await p.goto(B+r,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
  const res = await p.evaluate(()=>{
    const bar=[...document.querySelectorAll('*')].find(e=>{const s=getComputedStyle(e); return s.position==='fixed' && e.getBoundingClientRect().bottom>=innerHeight-4 && e.getBoundingClientRect().height>20 && e.getBoundingClientRect().height<140;});
    const barTop = bar? bar.getBoundingClientRect().top : innerHeight;
    window.scrollTo(0, document.body.scrollHeight);
    const els=[...document.querySelectorAll('main *, .page *')].filter(e=>e.getBoundingClientRect().height>0);
    const last=els.length? els.reduce((a,e)=>e.getBoundingClientRect().bottom>a.getBoundingClientRect().bottom?e:a) : null;
    return {barTop: Math.round(barTop), lastBottom: last?Math.round(last.getBoundingClientRect().bottom):null, cls: last?String(last.className).slice(0,30):null, vh: innerHeight};
  });
  const hidden = res.lastBottom!==null && res.lastBottom > res.barTop + 1;
  console.log(r, 'barTop', res.barTop, 'lastBottom', res.lastBottom, hidden? ('HIDDEN BEHIND BAR: '+res.cls) : 'clear');
}

// 2) speed: server response + first paint time per route
const p2 = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p2.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p2.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p2.fill('input[name="password"]',pass);
await p2.click('button:has-text("دخول")'); await p2.waitForTimeout(5000);
const speed=['/app/today','/app/tracks','/app/tracks?tab=courses','/app/me/plan','/app/me/courses','/app/community','/app/languages','/app/day/34a7df6f-5032-4903-b00a-04bfedb581cb','/admin/tracks','/admin/community'];
for (const r of speed){
  const t0=Date.now();
  await p2.goto(B+r,{waitUntil:'load'});
  const ms=Date.now()-t0;
  const nav = await p2.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0]; return n?{ttfb:Math.round(n.responseStart), dcl:Math.round(n.domContentLoadedEventEnd), load:Math.round(n.loadEventEnd)}:null;});
  console.log(r.padEnd(46), 'goto', ms+'ms', 'ttfb', nav.ttfb+'ms', 'dcl', nav.dcl+'ms');
}
await b.close();
