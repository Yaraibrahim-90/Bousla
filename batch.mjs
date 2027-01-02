import { chromium } from 'playwright-core';
const list=JSON.parse(process.argv[2]);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
async function shoot(items,auth){
  const ctx=await b.newContext({viewport:{width:1110,height:697},deviceScaleFactor:1,...(auth?{storageState:'/workspace/bousla/.auth.json'}:{})});
  const p=await ctx.newPage();
  for(const it of items){
    await p.goto('http://localhost:3000'+it.url,{waitUntil:'domcontentloaded',timeout:45000});
    await p.waitForTimeout(1200);
    await p.evaluate(()=>document.fonts.ready).catch(()=>{});
    await p.screenshot({path:'/workspace/shots/'+it.name+'.png'});
    const links=await p.$$eval('a',as=>as.filter(a=>a.offsetParent!==null).map(a=>(a.textContent||'').trim().replace(/\s+/g,' ').slice(0,28)+' -> '+a.getAttribute('href')).filter(t=>t&&!t.startsWith(' ->')));
    console.log('\n# '+it.name+' '+p.url().replace('http://localhost:3000',''));
    console.log(JSON.stringify(links.slice(0,10)));
  }
  await ctx.close();
}
await shoot(list.filter(x=>!x.auth),false);
await shoot(list.filter(x=>x.auth),true);
await b.close();
