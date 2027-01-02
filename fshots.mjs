import { chromium } from 'playwright-core';
const S='03b88973-7e45-431d-a664-015196451e1e', T='176e06b2-6ee0-4e32-b7c8-3d014e0f881d';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/app/stage/'+S,{waitUntil:'networkidle'});await p.waitForTimeout(1200);
await p.screenshot({path:'/workspace/shots/f1-stage-default.png'});
const cards=await p.evaluate(()=>[...document.querySelectorAll('.stg-src')].map(e=>e.innerText.replace(/\n/g,' / ')));
console.log('CARDS:',JSON.stringify(cards));
const off=await p.evaluate(()=>{const els=[...document.querySelectorAll('.stg-src')];const i=els.findIndex(e=>e.getAttribute('aria-pressed')!=='true');if(i>=0){els[i].click();return i;}return -1;});
await p.waitForTimeout(900);
await p.screenshot({path:'/workspace/shots/f2-stage-selected.png'});
console.log('clicked',off);
for (const [u,n] of [['/plan/'+S,'f3-time'],['/plan/'+S+'/ready','f4-ready'],['/app/stage/'+S+'/sources','f5-sources'],['/app','f6-today'],['/app/day/'+T,'f7-lesson']]) {
  await p.goto('http://localhost:3000'+u,{waitUntil:'networkidle'});await p.waitForTimeout(1000);
  await p.screenshot({path:'/workspace/shots/'+n+'.png'});
}
await b.close();
