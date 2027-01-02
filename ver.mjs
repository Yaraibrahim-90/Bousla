import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
console.log('TRACKS:', (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,150));
await p.goto('http://localhost:3000/admin',{waitUntil:'networkidle'});
console.log('OVERVIEW:', (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(60,280));
await b.close();
