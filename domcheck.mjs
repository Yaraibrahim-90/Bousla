import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3344';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/admin/courses/'+process.env.CID,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log('inputs per question:', await p.evaluate(()=>{
  const cards=[...document.querySelectorAll('.me-card')];
  return cards.map(c=>({inputs:c.querySelectorAll('input').length, names:[...c.querySelectorAll('input')].map(i=>i.name)}));
}));
await b.close();
