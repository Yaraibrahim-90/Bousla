import { chromium } from 'playwright-core';
import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ storageState: '.auth.json', viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
const base = 'http://localhost:3000';
const routes = ['/admin','/admin/tracks','/admin/stages','/admin/students','/admin/reviews','/admin/stats','/admin/notifications','/admin/tracks/new','/admin/stage/03b88973-7e45-431d-a664-015196451e1e','/admin/stages/03b88973-7e45-431d-a664-015196451e1e/preview','/admin/stage/03b88973-7e45-431d-a664-015196451e1e/sources','/admin/track/32befd1e-9f91-43cc-ae99-3493f982a19b','/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b','/admin/students/3bdb13d6-19e7-46a9-8407-763d43b29a3c'];
const seen = new Map();
for (const r of routes) {
  try {
    const res = await p.goto(base + r, { waitUntil: 'domcontentloaded', timeout: 25000 });
    const hrefs = await p.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')).filter(h => h && h.startsWith('/')));
    const txt = (await p.evaluate(() => document.body.innerText)).slice(0, 80).replace(/\n/g, ' ');
    console.log(r, res.status(), '|', hrefs.length, 'links |', txt.slice(0, 40));
    for (const h of hrefs) seen.set(h.split('?')[0], true);
  } catch (e) { console.log(r, 'ERR', e.message.slice(0, 60)); }
}
console.log('--- link check ---');
const hrefs = [...seen.keys()].filter(h => h.startsWith('/admin'));
for (const h of hrefs) {
  try {
    const res = await p.goto(base + h, { waitUntil: 'domcontentloaded', timeout: 25000 });
    if (res.status() !== 200) console.log('BROKEN', h, res.status());
  } catch (e) { console.log('BROKEN', h, 'ERR'); }
}
console.log('checked', hrefs.length, 'admin links');
await b.close();
