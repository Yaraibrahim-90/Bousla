import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3362';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2500);
await p.fill('.gnew input.input', 'شلة تحليل البيانات — دفعة ديسمبر');
await p.fill('.gnew textarea.input', 'بنراجع وبنذاكر مع بعض، ونسأل في أي حاجة وقفت معانا');
await p.waitForTimeout(600);
console.log('summary', (await p.locator('.gnew-summary').innerText()).slice(0,140));
await p.screenshot({path:'/workspace/shots/f5-gnew.png', fullPage:true});
await b.close();
