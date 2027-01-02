import { chromium } from 'playwright-core';
const B='http://localhost:3362';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
for (const w of [390, 360]) {
  const p = await (await b.newContext({viewport:{width:w,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true})).newPage();
  await p.goto(B+'/',{waitUntil:'load'}); await p.waitForTimeout(1200);
  const m = await p.evaluate(()=>({
    docW: document.documentElement.scrollWidth,
    winW: window.innerWidth,
    title: (()=>{const el=document.querySelector('.hero__title'); const cs=getComputedStyle(el); return {fs: cs.fontSize, lh: cs.lineHeight, h: el.getBoundingClientRect().height};})(),
    overflow: [...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right > window.innerWidth + 1).slice(0,5).map(el=>el.className||el.tagName),
  }));
  console.log(w, JSON.stringify(m));
  await p.screenshot({path:`/workspace/shots/m-landing-${w}.png`, fullPage:true});
  if (w===390) { await p.screenshot({path:'/workspace/shots/m-landing-390-top.png'}); }
}
await b.close();
