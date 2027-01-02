import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/app',{waitUntil:'networkidle'});
console.log('TODAY:', (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,600));
await b.close();
