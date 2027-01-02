import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1280,height:900}});
const p=await c.newPage();
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
for (const [name,ord] of [['مرحلة تجريبية أ',1],['مرحلة تجريبية ب',2]]) {
  const card=p.locator('div.card').filter({hasText:'مسار تجريبي QA'}).first();
  const form=card.locator('form').filter({has:p.locator('input[name="ord"]')}).last();
  await form.locator('input[name="name_ar"]').fill(name);
  await form.locator('input[name="ord"]').fill(String(ord));
  await form.locator('input[name="est_minutes"]').fill('60');
  await form.locator('button[type="submit"]').first().click();
  await p.waitForTimeout(2500);
  console.log('after stage',name,'->',p.url());
}
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
const i=t.indexOf('مسار تجريبي QA');
console.log('CARD:', t.slice(i, i+200));
await b.close();
