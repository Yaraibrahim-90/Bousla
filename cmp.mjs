import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [u,n] of [['/app/me/plan','cmp-tab'],['/plan/03b88973-7e45-431d-a664-015196451e1e/ready','cmp-ready']]) {
  const r=await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.waitForTimeout(900);
  const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
  console.log(n, r.status(), p.url().replace('http://localhost:3000',''), '::', t.slice(0,230));
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
}
await b.close();
