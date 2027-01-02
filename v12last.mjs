import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3312';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form button[type="submit"]'); await p.waitForTimeout(5000);
await p.goto(B+`/admin/stage/${ids.stage}/parts?saved=1`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
console.log('NOTICE on ?saved=1:', (await p.innerText('body')).includes('اتحفظ'));
const shots=[['v12-suggest','/app/suggest'],['v12-sources',`/app/stage/${ids.stage}/sources`],['v12-adm-sugg','/admin/suggestions'],['v12-me','/app/me'],['v12-metrack',`/app/me/track/${ids.enrollment.id}`],['v12-adm-stage',`/admin/stage/${ids.stage}`]];
for (const [n,path] of shots){ await p.goto(B+path,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200); await p.screenshot({path:`/workspace/shots/${n}.png`, fullPage:true}); console.log(n, (await p.innerText('body')).replace(/\s+/g,' ').slice(200,330)); }
await b.close();
