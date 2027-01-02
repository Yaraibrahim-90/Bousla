import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('.qa-pass','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
p.setDefaultTimeout(120000);
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('#email', { timeout: 120000 });
await p.fill('#email','yara.ibr0405@gmail.com');
await p.fill('#password', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(9000);
const m = async (path) => {
  await p.goto('http://localhost:3000'+path, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForTimeout(2500);
  return await p.evaluate(() => {
    const cs = getComputedStyle(document.body);
    const card = document.querySelector('.me-card') || document.querySelector('.trk-card') || document.querySelector('.stat-card');
    const h1 = document.querySelector('h1');
    return {
      bodyBg: cs.backgroundColor,
      bodyFont: cs.fontFamily,
      cardBg: card ? getComputedStyle(card).backgroundColor : null,
      h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
      noto: document.fonts.check('12px "Noto Kufi Arabic"'),
      loadedFonts: [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).slice(0,4),
      nav: [...document.querySelectorAll('.sidebar a, .sidebar button')].map(e=>e.textContent.trim()).filter(Boolean),
    };
  });
};
console.log('HOME', JSON.stringify(await m('/app'), null, 1));
console.log('TRACKS', JSON.stringify(await m('/app/tracks'), null, 1));
console.log('SETTINGS', JSON.stringify(await m('/app/settings'), null, 1));
await b.close();
