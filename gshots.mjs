import { chromium } from 'playwright-core';
const S='03b88973-7e45-431d-a664-015196451e1e';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [u,n] of [['/app/stage/'+S,'g1-stage'],['/plan/'+S,'g2-time'],['/plan/'+S+'/ready','g3-ready'],['/app/stage/'+S+'/sources','g4-sources'],['/app','g5-today'],['/app/day/176e06b2-6ee0-4e32-b7c8-3d014e0f881d','g6-lesson']]) {
  await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});await p.waitForTimeout(1200);
  const title=await p.evaluate(()=>document.querySelector('h1')?.innerText||document.title);
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
  console.log(n,'::',p.url().replace('http://localhost:3000',''),'::',title.replace(/\n/g,' '));
}
await b.close();
