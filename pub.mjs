import { chromium } from 'playwright-core';
const URL = 'https://bousla-git-v14-yaraibrahim-90s-projects.vercel.app';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
p.setDefaultTimeout(60000);
const resp = await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('status:', resp?.status(), 'url:', p.url());
await p.waitForTimeout(4000);
const info = await p.evaluate(() => {
  const cs = getComputedStyle(document.body);
  const h1 = document.querySelector('h1');
  const card = document.querySelector('.me-card, .tcard, .trk-card, .stat-card, section');
  return {
    bodyBg: cs.backgroundColor,
    bodyFont: cs.fontFamily,
    h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
    cardBg: card ? getComputedStyle(card).backgroundColor : null,
    cardSelector: card ? card.className : null,
    title: document.title,
    h1Text: h1?.textContent?.trim().slice(0, 60) ?? null,
    fontsLoaded: [...document.fonts].map(f => `${f.family} ${f.weight} ${f.status}`).slice(0, 8),
    notoCheck: document.fonts.check('12px "Noto Kufi Arabic"'),
    links: [...document.querySelectorAll('a')].map(a => `${a.textContent.trim().slice(0,24)} -> ${a.getAttribute('href')}`).slice(0, 20),
  };
});
console.log(JSON.stringify(info, null, 1));
await p.screenshot({ path: '/workspace/shots/pub-home.png' });
await p.screenshot({ path: '/workspace/shots/pub-home-full.png', fullPage: true });
await b.close();
