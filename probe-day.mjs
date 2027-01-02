import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForSelector('#email', { timeout: 45000 });
await p.fill('#email', 'yara.ibr0405@gmail.com');
await p.fill('#password', fs.readFileSync('.qa-pass', 'utf8').trim());
await p.click('button[type="submit"]');
await p.waitForTimeout(6000);
await p.goto('http://localhost:3000/app', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
const href = await p.$eval('a[href^="/app/day/"]', a => a.getAttribute('href')).catch(() => null);
console.log('HREF', href);
if (href) {
  await p.goto('http://localhost:3000' + href, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: '/workspace/shots/day-v1.png' });
  await p.screenshot({ path: '/workspace/shots/day-v1-full.png', fullPage: true });
  console.log('shot', p.url());
}
await b.close();
