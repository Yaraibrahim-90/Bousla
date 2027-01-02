import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3324';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
// item 21 line follows the picked days
await p.goto(B+'/plan/'+ids.stage,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
const before = await txt();
const lineBefore = before.match(/(٦٠ دقيقة × [^.]*\.)/)?.[1] ?? before.slice(0,0);
await p.locator('.wiz__days button').nth(1).click(); await p.waitForTimeout(600);
const after = await txt();
const lineAfter = after.match(/(٦٠ دقيقة × [^.]*\.)/)?.[1] ?? '';
console.log('LINE before:', lineBefore);
console.log('LINE after one day off:', lineAfter);
await p.screenshot({path:'/workspace/shots/i21-sixdays.png',fullPage:true});
// new pages
for (const [name, path] of [['i15-courses','/app/courses'],['i15-mycourses','/app/me/courses'],['i15-admin','/admin/courses']]) {
  const r = await p.goto(B+path,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
  console.log(name, r.status(), '|', (await txt()).slice(150, 330));
  await p.screenshot({path:`/workspace/shots/${name}.png`, fullPage:true});
}
await b.close();
