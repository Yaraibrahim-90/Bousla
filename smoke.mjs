import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('.qa-pass','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
for (const path of ['/signup','/onboarding/known','/onboarding/q/1']) {
  const r = await p.goto('http://localhost:3000'+path, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(800);
  const t = (await p.innerText('body')).replace(/\s+/g,' ');
  console.log(path, r?.status(), '|', t.slice(0,110));
}
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(4000);
for (const path of ['/app/me/index','/app/me/projects']) {
  const r = await p.goto('http://localhost:3000'+path, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(800);
  const t = (await p.innerText('body')).replace(/\s+/g,' ');
  console.log(path, r?.status(), '|', t.slice(0,140));
}
await b.close();
