import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/students',{waitUntil:'networkidle'});
const hrefs=await p.$$eval('a.adm-row', els=>els.map(e=>e.getAttribute('href')));
console.log('rows', hrefs);
await p.screenshot({path:'/workspace/shots/adm-students-v3.png'});
if(hrefs[0]){
  const r=await p.goto('http://localhost:3000'+hrefs[0],{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  console.log(r.status(), (await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '))).slice(80,700));
  await p.screenshot({path:'/workspace/shots/adm-student-detail.png'});
}
await b.close();
