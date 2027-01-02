import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B = 'http://localhost:3311';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto(B + '/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
const routes = [
  ['v12-suggest', '/app/suggest'],
  ['v12-sources', '/app/stage/' + ids.stage + '/sources'],
  ['v12-submit', '/app/stage/' + ids.stage + '/submit'],
  ['v12-plan', '/app/plan'],
  ['v12-me', '/app/me'],
  ['v12-metrack', '/app/me/track/' + ids.enrollment.id],
  ['v12-adm-sugg', '/admin/suggestions'],
  ['v12-adm-stage', '/admin/stage/' + ids.stage],
  ['v12-adm-parts', '/admin/stage/' + ids.stage + '/parts'],
];
for (const [name, path] of routes) {
  const r = await p.goto(B + path, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: `/workspace/shots/${name}.png`, fullPage: true });
  console.log(name, r.status(), '|', (await p.innerText('body')).replace(/\s+/g,' ').slice(0, 230));
}
await b.close();
