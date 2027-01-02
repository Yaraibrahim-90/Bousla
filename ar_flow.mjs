import { chromium } from 'playwright-core';
import fs from 'fs';
const STAGE=fs.readFileSync('/tmp/stage1.txt','utf8').trim();
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:1110,height:697},deviceScaleFactor:1,storageState:'/workspace/bousla/.auth.json'});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
async function shot(u,n){await p.goto('http://localhost:3000'+u,{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>document.fonts.ready).catch(()=>{});await p.waitForTimeout(500);
 await p.screenshot({path:'/workspace/shots/'+n+'.png'});console.log('shot',n,p.url());}
await p.goto('http://localhost:3000/app/stage/'+STAGE+'/sources',{waitUntil:'domcontentloaded'});
await shot('/app/stage/'+STAGE+'/sources','live-14-sources-noblock');
const rows=await p.$$('.src-row');
for(const r of rows){
  const t=await r.$eval('.src-row__title',e=>e.textContent).catch(()=>'');
  if(t&&t.includes('Bootcamp')){const btn=await r.$('.src-row__state');await btn.click();console.log('picked arabic');break;}
}
await p.click('.srcs__go');await p.waitForTimeout(3500);
console.log('after choose',p.url());
await shot('/app','live-15-today-arabic');
const links=await p.$$eval('a',as=>as.map(a=>a.getAttribute('href')).filter(h=>h&&h.startsWith('/app/day/')));
console.log('day',links[0]);
if(links[0]) await shot(links[0],'live-16-player-arabic');
console.log('errors',errs.slice(0,3));
await b.close();
