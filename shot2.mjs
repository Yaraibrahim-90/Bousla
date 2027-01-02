import { chromium } from 'playwright-core';
import fs from 'fs';
const paths = process.argv.slice(3);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForSelector('#email', { timeout: 45000 });
await p.fill('#email', 'yara.ibr0405@gmail.com');
await p.fill('#password', fs.readFileSync('.qa-pass', 'utf8').trim());
await p.click('button[type="submit"]');
await p.waitForTimeout(6000);
for (const spec of paths) {
  const [path, name] = spec.split('=');
  await p.goto('http://localhost:3000'+path, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `/workspace/shots/${name}.png` });
  await p.screenshot({ path: `/workspace/shots/${name}-full.png`, fullPage: true });
  console.log('shot', path, '->', name, p.url());
}
await b.close();
