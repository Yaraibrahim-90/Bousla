import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto('http://localhost:3005/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
for (const [name, path] of [['me2-taqadum','/app/me'], ['me2-courses','/app/me/courses']]) {
  await p.goto('http://localhost:3005' + path, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: `/workspace/shots/${name}.png` });
  console.log(name, '|', (await p.innerText('body')).replace(/\s+/g,' ').slice(0, 180));
}
await b.close();
