import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3362', ST='03b88973-7e45-431d-a664-015196451e1e';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(4500);
await p.goto(B+'/plan/'+ST+'/edit',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
const line = async () => (await p.content()).match(/pe-live">([^<]*)</)?.[1] ?? 'NONE';
for (const [chip,tag] of [['٣٠','q30'],['٦٠','q60'],['١٢٠','q120']]) {
  await p.locator(`.pe-chip:has-text("${chip}")`).first().click(); await p.waitForTimeout(250);
  console.log(tag, await line());
  await p.screenshot({path:`/workspace/shots/ar-${tag}.png`, fullPage:true});
}
await p.goto(B+'/app/me',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2400);
const h = await p.content();
console.log('stats boxes', /درس خلصته/.test(h), 'week card', /وقتك آخر أسبوع/.test(h), 'feed', /آخر نشاط/.test(h), 'go btns', (h.match(/card-go/g)||[]).length);
await p.screenshot({path:'/workspace/shots/ar-me.png', fullPage:true});
await p.locator('a:has-text("تحليل البيانات من الصفر")').first().click(); await p.waitForTimeout(2600);
console.log('track url', p.url());
await p.screenshot({path:'/workspace/shots/ar-track.png', fullPage:true});
await b.close();
