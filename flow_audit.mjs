import { chromium } from 'playwright-core';
import fs from 'fs';
const S1=fs.readFileSync('/tmp/stage1.txt','utf8').trim();
const T1='176e06b2-6ee0-4e32-b7c8-3d014e0f881d';
const signedOut=[['/','landing'],['/login','login'],['/signup','signup'],['/onboarding/known','known'],['/onboarding/field','field'],['/onboarding/q/1','q1'],['/onboarding/recommend','recommend']];
const signedIn=[['/app/tracks','tracks'],['/app/track','track'],['/app/stage/'+S1,'stage'],['/app/stage/'+S1+'/sources','sources'],
 ['/plan/'+S1,'time'],['/plan/'+S1+'/ready','ready'],['/app','today'],['/app/day/'+T1,'lesson'],
 ['/app/day/'+T1+'/quiz','quiz'],['/app/stage/'+S1+'/submit','submit'],['/app/languages','languages'],['/today','slash-today']];
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
async function run(list, storage){
  const ctx=await b.newContext({viewport:{width:1110,height:697},deviceScaleFactor:1,...(storage?{storageState:'/workspace/bousla/.auth.json'}:{})});
  const p=await ctx.newPage();
  for(const [url,name] of list){
    try{
      await p.goto('http://localhost:3000'+url,{waitUntil:'domcontentloaded',timeout:30000});
      await p.waitForTimeout(800);
      const links=await p.$$eval('a',as=>as.filter(a=>a.offsetParent!==null).map(a=>({t:(a.textContent||'').trim().replace(/\s+/g,' ').slice(0,30),h:a.getAttribute('href')})).filter(l=>l.t));
      const forms=await p.$$eval('form',fs=>fs.filter(f=>f.offsetParent!==null).length);
      const btns=await p.$$eval('button',bs=>bs.filter(x=>x.offsetParent!==null).map(x=>(x.textContent||'').trim().slice(0,22)).filter(Boolean).slice(0,5));
      console.log('\n## '+name+' '+url+' -> '+p.url().replace('http://localhost:3000','')+'  forms='+forms+' btns='+JSON.stringify(btns));
      console.log('  '+JSON.stringify(links.slice(0,10)));
    }catch(e){console.log('\n## '+name+' ERROR '+e.message.slice(0,60));}
  }
  await ctx.close();
}
await run(signedOut,false);
await run(signedIn,true);
await b.close();
