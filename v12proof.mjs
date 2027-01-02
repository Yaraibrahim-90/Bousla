import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B = 'http://localhost:3311';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
const txt = async () => (await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B + '/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);

// plan day-by-day
await p.goto(B + '/app/me/plan', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2200);
await p.screenshot({ path: '/workspace/shots/v12-plan.png', fullPage: true });
console.log('PLAN |', (await txt()).slice(250, 900));

// part page before
const partUrl = B + '/app/day/' + ids.task;
await p.goto(partUrl, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
const srcBefore = await p.$$eval('iframe', (els) => els.map((e) => e.getAttribute('src')));
console.log('IFRAME before |', JSON.stringify(srcBefore));

// admin: set start_seconds
await p.goto(B + '/admin/stage/' + ids.stage + '/parts', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
const inp = p.locator('input[type="number"]').first();
const partName = await inp.getAttribute('name');
await inp.fill('137');
await p.click('button[type="submit"]');
await p.waitForTimeout(3500);
console.log('SAVE start |', partName, '|', (await txt()).slice(-160));

await p.goto(partUrl, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
const srcAfter = await p.$$eval('iframe', (els) => els.map((e) => e.getAttribute('src')));
console.log('IFRAME after |', JSON.stringify(srcAfter));

// revert
await p.goto(B + '/admin/stage/' + ids.stage + '/parts', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1200);
await p.locator('input[type="number"]').first().fill('0');
await p.click('button[type="submit"]');
await p.waitForTimeout(3000);

// admin: test idea
await p.goto(B + '/admin/stage/' + ids.stage, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
await p.fill('input[name="idea1_title"]', 'تجربة مؤقتة');
await p.fill('textarea[name="idea1_steps"]', 'خطوة واحدة\nخطوة اتنين');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3500);
console.log('SAVE idea |', (await txt()).slice(-160));

await p.goto(B + '/app/stage/' + ids.stage + '/submit', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2200);
await p.screenshot({ path: '/workspace/shots/v12-ideas-filled.png', fullPage: true });
console.log('SUBMIT with idea |', (await txt()).slice(230, 900));

// clear idea
await p.goto(B + '/admin/stage/' + ids.stage, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1200);
await p.fill('input[name="idea1_title"]', '');
await p.fill('textarea[name="idea1_steps"]', '');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3500);
await p.goto(B + '/app/stage/' + ids.stage + '/submit', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2000);
await p.screenshot({ path: '/workspace/shots/v12-submit.png', fullPage: true });
console.log('SUBMIT empty |', (await txt()).slice(230, 700));
await b.close();
