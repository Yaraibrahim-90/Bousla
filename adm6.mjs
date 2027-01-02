import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [u,n] of [['/admin/tracks','adm-tracks-v2'],['/admin/students','adm-students'],['/admin/stats','adm-stats'],['/admin/notifications','adm-notifs'],['/admin/tracks/new','adm-new-track']]) {
  const r=await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.waitForTimeout(700);
  console.log(n, r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(70,290));
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
}
await b.close();
