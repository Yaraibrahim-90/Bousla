import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('.qa-pass','utf8').trim();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 2 });
const p = await c.newPage();
await p.goto('http://localhost:3000/login', { waitUntil: 'domcontentloaded' });
await p.waitForSelector('#email');
await p.fill('#email','yara.ibr0405@gmail.com');
await p.fill('#password', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(7000);

await p.goto('http://localhost:3000/app', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await p.screenshot({ path: '/workspace/shots/s1-home.png' });
await p.screenshot({ path: '/workspace/shots/s1-home-full.png', fullPage: true });

await p.goto('http://localhost:3000/app/settings', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const days = await p.locator('.stg-row__m').first().innerText().catch(()=> '');
console.log('settings line:', days.replace(/\s+/g,' '));
await p.screenshot({ path: '/workspace/shots/s2-settings.png' });
await p.screenshot({ path: '/workspace/shots/s2-settings-full.png', fullPage: true });

await p.goto('http://localhost:3000/app/stage/03b88973-7e45-431d-a664-015196451e1e', { waitUntil: 'networkidle' });
await p.waitForTimeout(2000);
const count = await p.locator('.page-sub').first().innerText().catch(()=> '');
console.log('stage sub:', count.replace(/\s+/g,' '));
await p.screenshot({ path: '/workspace/shots/s3-sources.png' });
// open the arabic playlist card to show its panel
const cards = p.locator('.src-row');
console.log('src rows:', await cards.count());
try { await p.getByRole('button', { name: /قائمة تشغيل/ }).first().click({ timeout: 3000 }); } catch { try { await cards.last().click({ timeout: 3000 }); } catch {} }
await p.waitForTimeout(1200);
await p.screenshot({ path: '/workspace/shots/s3b-sources-open.png' });
await p.screenshot({ path: '/workspace/shots/s3b-sources-open-full.png', fullPage: true });

await p.goto('http://localhost:3000/xyz', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1200);
console.log('404 text:', (await p.locator('h1').first().innerText().catch(()=> '')).trim());
await p.screenshot({ path: '/workspace/shots/s4-404.png' });

await p.goto('http://localhost:3000/app/community/challenge/e8c63204-43bc-4724-be73-62cbab439eaf/inside', { waitUntil: 'networkidle' });
await p.waitForTimeout(2000);
try { await p.getByRole('button', { name: 'سجّل النهاردة' }).click({ timeout: 4000 }); await p.waitForTimeout(6000); } catch (e) { console.log('checkin click:', e.message.slice(0,60)); }
console.log('inside url:', p.url());
await p.screenshot({ path: '/workspace/shots/s5-inside.png' });
await p.screenshot({ path: '/workspace/shots/s5-inside-full.png', fullPage: true });
await b.close();
