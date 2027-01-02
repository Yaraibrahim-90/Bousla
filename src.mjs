import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const r=await p.goto('http://localhost:3000/admin/stage/03b88973-7e45-431d-a664-015196451e1e/sources',{waitUntil:'networkidle'});
await p.waitForTimeout(700);
console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(80,900));
await p.screenshot({path:'/workspace/shots/adm-sources-stage.png'});
await b.close();
