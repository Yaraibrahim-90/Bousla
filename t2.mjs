import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/plan/03b88973-7e45-431d-a664-015196451e1e',{waitUntil:'networkidle'});
await p.waitForTimeout(1000);
const line=async()=>await p.evaluate(()=>document.querySelector('.wiz__summary')?.innerText||'(none)');
console.log('initial:',await line());
await p.locator('.wiz-day').nth(2).click(); // 3 days
await p.waitForTimeout(400);
console.log('after 3 chips:',await line());
await p.screenshot({path:'/workspace/shots/t-time-3days.png'});
await p.locator('.wiz-day').nth(4).click(); // 5 days
await p.waitForTimeout(400);
console.log('after 5 chips:',await line());
await p.screenshot({path:'/workspace/shots/t-time-5days.png'});
await b.close();
