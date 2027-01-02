import { chromium } from 'playwright-core';
import fs from 'fs';
const B='http://localhost:3362';
const {cid}=JSON.parse(fs.readFileSync('/tmp/poster-ids.json','utf8'));
const P2='Qa2-bousla-2027!';
const accts=[['qa.team.two@bousla-qa.dev','قرأت عن window functions وجربتها'],['qa.team.three@bousla-qa.dev','عملت groupby على الشهر وطلعت الاتجاه'],['qa.team.four@bousla-qa.dev','نضفت التكرارات من ملف المبيعات']];
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
for (const [email,note] of accts){
  const ctx = await b.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  const p = await ctx.newPage();
  await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
  await p.fill('input[name="email"]',email);
  await p.fill('input[name="password"]',P2);
  await p.click('button:has-text("دخول")');
  try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
  await p.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p.waitForTimeout(1500);
  const join = p.locator('button:has-text("انضم للتحدي")');
  if (await join.count()) { await join.first().click(); await p.waitForTimeout(2600); }
  await p.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p.waitForTimeout(1500);
  const done = p.locator('.chal-done summary');
  if (await done.count()) {
    await done.first().click(); await p.waitForTimeout(400);
    await p.locator('.chal-done__form textarea').fill(note);
    await p.locator('.chal-done__form button:has-text("حفظ")').first().click(); await p.waitForTimeout(2600);
  }
  console.log(email, 'joined+checked');
  await ctx.close();
}
await b.close();
