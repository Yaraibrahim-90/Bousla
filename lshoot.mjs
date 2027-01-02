import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('.qa-pass','utf8').trim();
const routes = JSON.parse(process.argv[2]);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 1 });
const p = await c.newPage();
for (let i = 0; i < 40; i++) {
  try { const r = await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 8000 }); if (r && r.status() === 200) break; } catch {}
  await p.waitForTimeout(3000);
}
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(4500);
for (const [name, path] of routes) {
  const r = await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `/workspace/shots/${name}.png` });
  const text = (await p.innerText('body')).replace(/\s+/g, ' ');
  console.log(name, r?.status(), '|', text.slice(0, 150));
}
await b.close();
