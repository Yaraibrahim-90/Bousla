import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('.qa-pass','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
await p.waitForSelector('#email');
await p.fill('#email','yara.ibr0405@gmail.com');
await p.fill('#password', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(6000);
for (const [path,name] of [['/app/community','a039'],['/app/community?tab=groups','a040']]) {
  await p.goto('http://localhost:3000'+path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: `/workspace/shots/${name}.png` });
  await p.screenshot({ path: `/workspace/shots/${name}-full.png`, fullPage: true });
  const dead = await p.$$eval('a,button', els => els.filter(e => {
    const t=(e.textContent||'').trim(); return !t && !e.getAttribute('aria-label');
  }).length);
  console.log(name, 'unlabeled controls:', dead);
}
await b.close();
