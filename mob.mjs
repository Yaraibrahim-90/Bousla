import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3336';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
const routes=[['mob-today','/app'],['mob-stage','/app/stage/'+ids.stage],['mob-me','/app/me'],['mob-courses','/app/courses'],['mob-community','/app/community']];
for (const [name,path] of routes) {
  await p.goto(B+path,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
  const overflow = await p.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth }));
  console.log(name, JSON.stringify(overflow), '| hscroll:', overflow.scrollW > overflow.clientW + 2);
  await p.screenshot({path:`/workspace/shots/${name}.png`, fullPage:false});
}
await b.close();
