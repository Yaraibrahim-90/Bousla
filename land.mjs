import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
const h = await p.evaluate(() => document.body.scrollHeight);
const steps = Math.ceil(h / 697);
for (let i = 0; i < steps; i++) {
  await p.evaluate((y) => window.scrollTo(0, y), i * 697);
  await p.waitForTimeout(350);
  await p.screenshot({ path: `/workspace/shots/land-${i + 1}.png` });
}
console.log('height', h, 'steps', steps);
await b.close();
