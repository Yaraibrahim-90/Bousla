import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [path,name] of [['/app/me?tab=plan','app-plan'],['/today','app-today'],['/app/day/does-not-exist','app-day-404']]) {
  const r=await p.goto('http://localhost:3000'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  console.log(path, r.status(), p.url());
  await p.screenshot({path:`/workspace/shots/${name}.png`, fullPage:true});
}
await b.close();
