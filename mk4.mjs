import { chromium } from 'playwright-core';
const TID='fef236f3-e848-4814-b43f-b79fe723aa5b';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1280,height:900}});
const p=await c.newPage();
for (const [name,ord] of [['مرحلة تجريبية أ',1],['مرحلة تجريبية ب',2]]) {
  await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
  const form=p.locator('form:has(input[name="track_id"][value="'+TID+'"])').first();
  await form.locator('input[name="name_ar"]').fill(name);
  await form.locator('input[name="ord"]').fill(String(ord));
  await form.locator('input[name="est_minutes"]').fill('60');
  await form.locator('button[type="submit"]').first().click();
  await p.waitForTimeout(2500);
  console.log('stage',name,'->',p.url().split('?')[1]||'no-query');
}
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
const i=t.indexOf('مسار تجريبي QA');
console.log('CARD:', t.slice(i,i+170));
await b.close();
