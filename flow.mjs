import { chromium } from 'playwright-core';
import fs from 'fs';
const EMAIL='yara.ibr0405@gmail.com';
const PASS=fs.readFileSync('/workspace/bousla/.qa-pass','utf8').trim();
const STAGE=fs.readFileSync('/tmp/stage1.txt','utf8').trim();
const STATE='/workspace/bousla/.auth.json';
const SHOTS='/workspace/shots';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:1110,height:697},deviceScaleFactor:1,...(fs.existsSync(STATE)?{storageState:STATE}:{})});
const page=await ctx.newPage();
const errs=[];page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});page.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
async function login(){await page.goto('http://localhost:3000/login',{waitUntil:'networkidle'});
 await page.fill('#email',EMAIL);await page.fill('#password',PASS);await page.click('button[type=submit]');
 for(let i=0;i<20;i++){await page.waitForTimeout(500);if(!page.url().includes('/login'))break;}
 await ctx.storageState({path:STATE});console.log('logged in',page.url());}
async function shoot(p,name){await page.goto('http://localhost:3000'+p,{waitUntil:'networkidle',timeout:60000});
 if(page.url().includes('/login')){await login();await page.goto('http://localhost:3000'+p,{waitUntil:'networkidle',timeout:60000});}
 await page.evaluate(()=>document.fonts.ready).catch(()=>{});await page.waitForTimeout(400);
 await page.screenshot({path:`${SHOTS}/${name}.png`});console.log('shot',name,page.url());}

await page.goto('http://localhost:3000/app/stage/'+STAGE+'/sources',{waitUntil:'networkidle'});
if(page.url().includes('/login')) await login();
await page.goto('http://localhost:3000/app/stage/'+STAGE+'/sources',{waitUntil:'networkidle'});
const rows=await page.$$('.src-row');
console.log('rows',rows.length);
for(const r of rows){
  const t=await r.$eval('.src-row__title',e=>e.textContent).catch(()=>'');
  if(t && t.includes('Full Course for Beginners')){const b=await r.$('.src-row__state');await b.click();console.log('picked',t);break;}
}
await page.waitForTimeout(300);
await page.screenshot({path:`${SHOTS}/live-04b-sources-picked.png`});
await page.click('.srcs__go');
await page.waitForTimeout(2500);
console.log('after choose:',page.url());
await shoot(page.url().replace('http://localhost:3000',''),'live-05-time');
const go=await page.$('.wiz__go');
if(go){await go.click();await page.waitForTimeout(4000);console.log('after plan:',page.url());}
await shoot(page.url().replace('http://localhost:3000',''),'live-06-ready');
await shoot('/app','live-07-today');
const hrefs=await page.$$eval('a',as=>as.map(a=>a.getAttribute('href')).filter(h=>h&&h.startsWith('/app/day/')));
console.log('day links',hrefs.slice(0,3));
if(hrefs[0]){await shoot(hrefs[0],'live-08-player');await shoot(hrefs[0]+'/quiz','live-09-quiz');}
await shoot('/app/languages','live-10-languages');
console.log('errors',errs.slice(0,6));
await browser.close();
