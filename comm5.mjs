import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3362';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:25000}); } catch {}
console.log('after login url', p.url());
for (const [title, task] of [['تحدي ٣٠ يوم Python','ساعة واحدة في اليوم — مشروع صغير كل أسبوع'],['تحدي المراجعة النهائية','مراجعة صفحة كل يوم قبل الامتحان']]) {
  await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2500);
  if (!(await p.locator('input[name="title_ar"]').count())) { console.log('no form at', p.url()); continue; }
  await p.fill('input[name="title_ar"]', title);
  await p.fill('input[name="daily_task_ar"]', task);
  await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3500);
  console.log('created ->', p.url());
}
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/cm39.png', fullPage:true});
const h39=await p.content();
console.log('39 empty banner', /لسه مش في تحدي/.test(h39), 'join cards', (h39.match(/cmt-join__card/g)||[]).length);
await p.goto(B+'/app/community/join',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/cm40.png', fullPage:true});
console.log('40 cards', ((await p.content()).match(/cmt-join__card/g)||[]).length);
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2000);
const joinBtn = p.locator('form button:has-text("انضم")').first();
if (await joinBtn.count()) { await joinBtn.click(); await p.waitForTimeout(3500); }
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2500);
await p.screenshot({path:'/workspace/shots/cm38.png', fullPage:true});
const h38=await p.content();
console.log('38 banner', /افتح تحدي الأصدقاء/.test(h38), 'rank', /مرتبتك/.test(h38), 'lb rows', (h38.match(/cmt-lb__row/g)||[]).length);
await b.close();
