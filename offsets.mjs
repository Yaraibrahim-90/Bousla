import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3315';
const days=[['day1','34a7df6f-5032-4903-b00a-04bfedb581cb'],['day2','6432ecd6-e5f0-4e7a-a0b0-f4f5b7497c79'],['day3','e1dcb9cd-1198-47b0-85e8-e9da5af8e45e']];
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
for (const [name,id] of days) {
  await p.goto(B+'/app/day/'+id,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
  const src = await p.$$eval('iframe', e=>e.map(x=>x.getAttribute('src')));
  const body = (await p.innerText('body')).replace(/\s+/g,' ');
  console.log(name, JSON.stringify(src), '|', body.slice(200, 380));
  await p.screenshot({path:`/workspace/shots/off-${name}.png`, fullPage:true});
}
await p.goto(B+`/app/stage/${ids.stage}/submit`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
console.log('SUBMIT page has brief box:', (await p.innerText('body')).includes('المطلوب منك'));
await p.screenshot({path:'/workspace/shots/off-submit.png', fullPage:true});
await b.close();
