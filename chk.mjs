import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1280,height:900}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
console.log(t.slice(0,120));
console.log('has QA track:', t.includes('مسار تجريبي QA'), 'slug count:', (t.match(/qa-test-track/g)||[]).length);
await b.close();
