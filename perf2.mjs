import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
await p.goto('http://localhost:3315/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const routes = [['النهاردة','/app'],['المسارات','/app/tracks'],['المرحلة','/app/stage/'+ids.stage],['الجزء','/app/day/'+ids.task],['مساري','/app/me'],['الأدمن','/admin']];
for (const [name, path] of routes) {
  const docs = [];
  for (let i = 0; i < 5; i++) {
    const t0 = Date.now();
    await p.goto('http://localhost:3315' + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
    docs.push(Date.now() - t0);
  }
  docs.sort((a,b)=>a-b);
  console.log(name.padEnd(9), 'median', docs[2] + 'ms', '| all', docs.join(','));
}
await b.close();
