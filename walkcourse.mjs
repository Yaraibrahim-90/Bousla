import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3342';
const CID=process.env.CID;
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
const txt=async()=>(await p.innerText('body')).replace(/\s+/g,' ');
const shot=async(n)=>{ await p.screenshot({path:`/workspace/shots/walk-c-${n}.png`, fullPage:true}); };
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
// 1 tab
await p.goto(B+'/app/tracks?tab=courses',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await shot('1-tab'); console.log('1', (await txt()).slice(150,300));
// 2 course page
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await shot('2-course'); console.log('2', (await txt()).slice(140,420));
// 3 press start on the second source
const buttons = p.locator('text=ابدأ بالمصدر ده');
console.log('start buttons:', await buttons.count());
await buttons.nth(1).click(); await p.waitForTimeout(4500);
await shot('3-plan'); console.log('3 url', p.url(), '|', (await txt()).slice(140,420));
// 4 back to course: boxes
await p.goto(B+'/app/course/'+CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await shot('4-course-started'); console.log('4', (await txt()).slice(140,460));
// 5 try a course day screen
const firstDay = p.locator('.adm-row').first();
console.log('day rows:', await p.locator('.adm-row').count());
await p.goto(B+'/app/course/'+CID+'/quiz',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await shot('5-quiz'); console.log('5 quiz page:', (await txt()).slice(120,320));
await b.close();
