import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto('http://localhost:3006/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const routes = [
  ['s-courses','/app/me/courses'],
  ['s-plan','/app/me/plan'],
  ['s-time','/plan/'+ids.stage],
  ['s-community','/app/community'],
  ['s-stage','/app/stage/'+ids.stage],
];
for (const [name, path] of routes) {
  await p.goto('http://localhost:3006' + path, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: `/workspace/shots/${name}.png`, fullPage: true });
  console.log(name, '|', (await p.innerText('body')).replace(/\s+/g,' ').slice(0, 150));
}
await b.close();
