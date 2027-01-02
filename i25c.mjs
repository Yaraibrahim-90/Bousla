import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3321';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
await p.goto(B+'/app/community?tab=groups',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
console.log('groups tab shows it:', (await txt()).includes('مجموعة تجربة'));
await p.screenshot({path:'/workspace/shots/i25-student-groups.png',fullPage:true});
// clean up both through the admin delete buttons
await p.goto(B+'/admin/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
for (const table of ['challenges','groups']) {
  const form = p.locator(`form:has(input[value="${table}"])`).first();
  if (await form.count()) { await form.locator('button[type="submit"]').click(); await p.waitForTimeout(3000); console.log('deleted', table, '| url', p.url()); }
}
await p.goto(B+'/admin/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
const t = await txt();
console.log('after cleanup — challenge gone:', !t.includes('تحدي تجربة'), '| group gone:', !t.includes('مجموعة تجربة'));
await p.screenshot({path:'/workspace/shots/i25-admin-empty.png',fullPage:true});
await b.close();
