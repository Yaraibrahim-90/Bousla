import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [u,n] of [['/admin/sources','adm-new-sources'],['/admin','adm-new-overview']]) {
  const r=await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
  await p.waitForTimeout(800);
  console.log(n, r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(0,220));
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
}
await b.close();
