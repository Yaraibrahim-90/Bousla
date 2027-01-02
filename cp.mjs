import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b/stages',{waitUntil:'networkidle'});
await p.screenshot({path:'/workspace/shots/adm-stages-v2.png'});
await Promise.all([
  p.waitForNavigation({waitUntil:'networkidle'}).catch(()=>null),
  p.getByRole('button',{name:'نسخ المسار'}).click(),
]);
await p.waitForTimeout(1500);
console.log('after copy url:', p.url());
console.log((await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,500));
await p.screenshot({path:'/workspace/shots/adm-track-copied.png'});
await b.close();
