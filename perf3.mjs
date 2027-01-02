import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3316';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
const routes=[['النهاردة','/app'],['المرحلة','/app/stage/'+ids.stage],['الجزء','/app/day/'+ids.task],['مساري','/app/me'],['الأدمن','/admin']];
for (const [name,path] of routes) {
  const docs=[];
  for (let i=0;i<5;i++){ const t0=Date.now(); await p.goto(B+path,{waitUntil:'domcontentloaded',timeout:60000}); docs.push(Date.now()-t0); }
  docs.sort((a,b)=>a-b);
  console.log(name.padEnd(8),'median',docs[2]+'ms','| all',docs.join(','));
}
await b.close();
