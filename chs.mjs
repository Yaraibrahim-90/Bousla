import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/app/stage/03b88973-7e45-431d-a664-015196451e1e/change-source',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,600));
await p.screenshot({path:'/workspace/shots/app-change-source.png'});
await b.close();
