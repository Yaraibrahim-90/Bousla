import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [id,tag] of [['11111111-1111-4111-8111-111111111111','a'],['3fe87c08-8112-4790-8f9d-ae5dea21619d','b']]) {
  const r=await p.goto('http://localhost:3000/admin/students/'+id,{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
  console.log(tag, r.status(), t.slice(80,560));
  await p.screenshot({path:`/workspace/shots/adm-student-${tag}.png`});
}
await b.close();
