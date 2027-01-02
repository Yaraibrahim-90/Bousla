import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [u,n] of [['/admin/tracks','adm-tracks-v3'],['/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b/stages','adm-stages'],['/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b','adm-track-edit']]) {
  const r=await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.waitForTimeout(700);
  console.log(n, r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(80,250));
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
}
await b.close();
