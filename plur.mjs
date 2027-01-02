import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ storageState: '.auth.json', viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
const pages = [
  ['/app/stage/03b88973-7e45-431d-a664-015196451e1e/change-source', 'cs-plurals'],
  ['/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b/stages', 'stages-plurals'],
];
for (const [path, name] of pages) {
  const r = await p.goto('http://localhost:3000' + path, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  const text = await p.evaluate(() => document.body.innerText.replace(/\n+/g, ' | '));
  console.log(path, r.status(), '|', text.slice(0, 240));
  await p.screenshot({ path: `/workspace/shots/${name}.png`, fullPage: true });
}
await b.close();
