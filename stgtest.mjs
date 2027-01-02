import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ storageState: '.auth.json', viewport: { width: 1110, height: 900 } });
const p = await c.newPage();
await p.goto('http://localhost:3000/app/settings', { waitUntil: 'networkidle' });
await p.locator('.stg-day').nth(5).click();          // 6 days
await p.locator('input[name="minutes"][value="60"]').check();
await p.locator('.stg-foot button').click();
await p.waitForTimeout(2500);
const note = await p.locator('.stg-foot__note').innerText();
console.log('NOTE:', note);
await p.reload({ waitUntil: 'networkidle' });
const days = await p.locator('.stg-row__m').first().innerText();
console.log('DAYS AFTER RELOAD:', days);
console.log('MINUTES CHECKED:', await p.locator('input[name="minutes"]:checked').getAttribute('value'));
await p.screenshot({ path: '/workspace/shots/app-settings-saved.png' });
await b.close();
