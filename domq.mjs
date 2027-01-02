import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1110,height:697},storageState:'/workspace/bousla/.auth.json'});
const p=await ctx.newPage();
await p.goto(process.argv[2],{waitUntil:'domcontentloaded',timeout:40000});
await p.waitForTimeout(1200);
const t=await p.evaluate(()=>{
  const card=document.querySelectorAll('.trk-card')[1]||document.body;
  return {text:(card.textContent||'').replace(/\s+/g,' ').slice(0,400), links:[...document.querySelectorAll('a')].map(a=>(a.textContent||'').trim()).filter(Boolean).slice(0,20)};
});
console.log(JSON.stringify(t,null,1));
await b.close();
