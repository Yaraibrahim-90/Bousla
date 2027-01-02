import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/admin/students/3bdb13d6-19e7-46a9-8407-763d43b29a3c',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(80,900));
await p.screenshot({path:'/workspace/shots/adm-student-full.png'});
await b.close();
