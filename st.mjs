import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/admin/stats',{waitUntil:'networkidle'});
await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(800);
console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(90,420));
await p.screenshot({path:'/workspace/shots/adm-stats-v3.png'});
await b.close();
