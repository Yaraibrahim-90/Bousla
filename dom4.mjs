import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1280,height:900}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
const forms=await p.evaluate(()=>[...document.querySelectorAll('form')].map((f,i)=>({i,cls:String(f.className),inputs:[...f.querySelectorAll('input,select,textarea')].map(x=>x.name).filter(Boolean).slice(0,8),trackId:f.querySelector('input[name="track_id"]')?.value||null})));
console.log(JSON.stringify(forms.slice(-5),null,1));
await b.close();
