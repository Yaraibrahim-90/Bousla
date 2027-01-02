import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto('http://localhost:3003/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const routes = [
  ['النهاردة', '/app'],
  ['المسارات', '/app/tracks'],
  ['المرحلة', '/app/stage/' + ids.stage],
  ['الجزء', '/app/day/' + ids.task],
  ['مساري', '/app/me'],
  ['الأدمن', '/admin'],
];
for (const [name, path] of routes) {
  const times = [];
  for (let i = 0; i < 3; i++) {
    const t0 = Date.now();
    const r = await p.goto('http://localhost:3003' + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const t1 = Date.now();
    await p.waitForLoadState('networkidle');
    const t2 = Date.now();
    times.push({ status: r?.status(), doc: t1 - t0, full: t2 - t0 });
  }
  console.log(name.padEnd(10), JSON.stringify(times));
}
await b.close();
