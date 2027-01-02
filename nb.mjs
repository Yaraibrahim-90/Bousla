import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [path,name] of [['/app/notifications','app-notifs'],['/app','app-today-v2']]) {
  const r=await p.goto('http://localhost:3000'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(800);
  console.log(path, r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,220));
  await p.screenshot({path:`/workspace/shots/${name}.png`, fullPage:true});
}
const api=await p.evaluate(async()=>{const r=await fetch('/api/notifications');return r.status+' '+await r.text();});
console.log('api', api);
await b.close();
