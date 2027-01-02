import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3340';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/admin',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log(JSON.stringify(await p.evaluate(() => {
  const info = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { sel, l: Math.round(r.left), w: Math.round(r.width), pad: [cs.paddingLeft, cs.paddingRight], mar: [cs.marginLeft, cs.marginRight], disp: cs.display, dir: cs.direction, pos: cs.position };
  };
  return [info('body'), info('.shell'), info('.shell__main'), info('aside.sidebar')];
}), null, 1));
await b.close();
