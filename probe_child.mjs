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
  const main = document.querySelector('.shell__main');
  const out = [];
  main.querySelectorAll('*').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > 400 || r.width > 380)) out.push({ tag: el.tagName, cls: (el.className||'').toString().slice(0,44), w: Math.round(r.width), r: Math.round(r.right) });
  });
  return out.slice(0, 10);
}), null, 1));
await b.close();
