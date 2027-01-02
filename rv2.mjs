import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/admin/reviews',{waitUntil:'networkidle'});
await p.waitForTimeout(700);
console.log('after', r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(60,400));
await p.screenshot({path:'/workspace/shots/adm-reviews-empty.png'});
await b.close();
