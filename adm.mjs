import { chromium } from 'playwright-core';
const S='03b88973-7e45-431d-a664-015196451e1e';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
const urls=['/admin/tracks','/admin/fields','/admin/sources','/admin/quiz','/admin/stage/'+S+'/sources','/admin/stage/'+S+'/questions'];
for (const u of urls) {
  const r=await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ').slice(0,220));
  console.log(`${u} -> status ${r.status()} final ${p.url().replace('http://localhost:3000','')} :: ${t}`);
  const name='adm-'+u.replace(/\//g,'_');
  await p.screenshot({path:'/workspace/shots/'+name+'.png'});
}
await b.close();
