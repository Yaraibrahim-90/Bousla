import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:1110,height:697}});
const p=await c.newPage();
for (const [path,name] of [['/terms','terms'],['/privacy','privacy'],['/signup','signup-terms']]) {
  const r=await p.goto('http://localhost:3000'+path,{waitUntil:'networkidle'});
  await p.waitForTimeout(500);
  const links = await p.evaluate(()=>Array.from(document.querySelectorAll('a[href="/terms"],a[href="/privacy"]')).length);
  console.log(path, r.status(), 'legal links on page:', links);
  await p.screenshot({path:`/workspace/shots/${name}.png`});
}
await b.close();
