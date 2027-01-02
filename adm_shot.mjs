import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3341';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
for (const [name, path] of [['mob-admin','/admin'],['mob-admin-students','/admin/students']]) {
  await p.goto(B+path,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
  console.log(name, await p.evaluate(()=>document.documentElement.scrollWidth));
  await p.screenshot({path:`/workspace/shots/${name}.png`, fullPage:false});
}
await b.close();
