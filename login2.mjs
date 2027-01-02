import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
await p.fill('#email', 'yara.ibr0405@gmail.com');
await p.fill('#password', fs.readFileSync('.qa-pass', 'utf8').trim());
await p.click('button[type="submit"]');
await p.waitForTimeout(4000);
console.log('after login url', p.url());
await c.storageState({ path: '.auth.json' });
console.log('state saved');
const pages = [
  ['/app/stage/03b88973-7e45-431d-a664-015196451e1e/quiz', 'stage-quiz'],
  ['/app/stage/03b88973-7e45-431d-a664-015196451e1e', 'stage-page-v2'],
];
for (const [path, name] of pages) {
  const r = await p.goto('http://localhost:3000' + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(700);
  const text = await p.evaluate(() => document.body.innerText.replace(/\n+/g, ' | '));
  console.log(path, r.status(), '|', text.slice(0, 220));
  await p.screenshot({ path: `/workspace/shots/${name}.png`, fullPage: true });
}
await b.close();
