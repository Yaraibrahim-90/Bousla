import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/plan/03b88973-7e45-431d-a664-015196451e1e/ready',{waitUntil:'networkidle'});
const r=await p.evaluate(()=>{
  const w=document.documentElement.clientWidth;
  const wide=[...document.querySelectorAll('*')].map(el=>({t:String(el.className)||el.tagName,w:Math.round(el.getBoundingClientRect().width)})).filter(x=>x.w>w+2).slice(0,6);
  return {clientW:w, scrollW:document.documentElement.scrollWidth, scrollLeft:document.documentElement.scrollLeft, wide};
});
console.log(JSON.stringify(r));
await b.close();
