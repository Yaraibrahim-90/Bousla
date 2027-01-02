import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const line=async()=>await p.evaluate(()=>document.querySelector('.wiz__summary')?.innerText||'(none)');
for (const n of [1,3,4,5]) {
  await p.goto('http://localhost:3000/plan/03b88973-7e45-431d-a664-015196451e1e',{waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  await p.locator('.wiz-day').nth(n-1).click();
  await p.waitForTimeout(400);
  const chips=await p.evaluate(()=>[...document.querySelectorAll('.wiz-day')].map(x=>x.className.includes('is-on')?'ON':'off').join(','));
  console.log(`${n} chips (clicked .wiz-day nth(${n-1})) -> ${await line()}  || state: ${chips}`);
}
await b.close();
