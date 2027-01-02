import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/app/profile',{waitUntil:'networkidle'});
await p.waitForTimeout(900);
console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,600));
await p.screenshot({path:'/workspace/shots/app-profile.png', fullPage:true});
await b.close();
