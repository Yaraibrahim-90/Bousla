import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1110, height: 697 } });
const url = process.argv[2] || 'http://localhost:3000/login';
await p.goto(url, { waitUntil: 'networkidle' });
const r = await p.evaluate(() => {
  const g = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const auth = document.querySelector('.auth');
  return {
    dir: getComputedStyle(document.body).direction,
    auth: g('.auth'), form: g('.auth__form'), panel: g('.auth__panel'),
    title: g('.auth__title'), input: g('.auth__form .input'),
    docW: document.documentElement.clientWidth,
    authCols: auth ? getComputedStyle(auth).gridTemplateColumns : null,
  };
});
console.log(JSON.stringify(r));
await b.close();
