import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const B='http://localhost:3340';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
await p.goto(B+'/admin',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
const base = await p.evaluate(() => {
  const main = document.querySelector('.shell__main');
  const shell = document.querySelector('.shell');
  const cs = main ? getComputedStyle(main) : null;
  return {
    scrollW: document.documentElement.scrollWidth,
    shellDisplay: shell ? getComputedStyle(shell).display : null,
    mainRect: main ? { l: Math.round(main.getBoundingClientRect().left), w: Math.round(main.getBoundingClientRect().width) } : null,
    mainPad: cs ? [cs.paddingLeft, cs.paddingRight, cs.marginLeft, cs.marginRight, cs.width] : null,
    bodyOverflowX: getComputedStyle(document.body).overflowX,
  };
});
console.log('base', JSON.stringify(base));
const trials = {
  'no shadow': '*{box-shadow:none!important}',
  'no sidebar': 'aside.sidebar{display:none!important}',
  'page-head block': '.page-head{display:block!important}',
  'main overflow hidden': '.shell__main{overflow-x:hidden!important}',
  'everything max-width': '*{max-width:100vw!important}',
};
for (const [name, css] of Object.entries(trials)) {
  await p.addStyleTag({ content: css });
  await p.waitForTimeout(300);
  const w = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(name, '->', w);
}
await b.close();
