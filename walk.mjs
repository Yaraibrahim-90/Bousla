// full walkthrough: one PNG per screen, in the order a user meets them,
// plus a JSON dump of every link/button on each screen for the index.
import { chromium } from 'playwright-core';
import fs from 'fs';

const pass = fs.readFileSync('.qa-pass','utf8').trim();
const outDir = '/workspace/shots/walk';
const PORT = process.env.PORT || "3000";
const BASE = "http://localhost:" + PORT;
const routes = JSON.parse(fs.readFileSync(process.argv[2] || 'walk-routes.json','utf8'));

const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 }, deviceScaleFactor: 1 });
const p = await c.newPage();
const index = [];

async function login(email, pw) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await p.goto(BASE + "/login", { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForSelector('input[name="email"]', { timeout: 30000 });
    await p.fill('input[name="email"]', email);
    await p.fill('input[name="password"]', pw);
    await p.click('button[type="submit"]');
    await p.waitForTimeout(4500);
    if (!p.url().includes('/login')) return true;
  }
  return false;
}

let signedIn = false;

for (const route of routes) {
  if (route.auth === 'none' && signedIn) {
    await c.clearCookies();
    signedIn = false;
  } else if (route.auth !== 'none' && !signedIn) {
    await login('yara.ibr0405@gmail.com', pass);
    signedIn = true;
  }
  const url = BASE + route.path;
  let status = 0;
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    status = r ? r.status() : 0;
  } catch (err) {
    status = -1;
  }
  await p.waitForTimeout(900);
  const file = `${outDir}/${route.num}-${route.name}.png`;
  await p.screenshot({ path: file, fullPage: true });

  const info = await p.evaluate(() => {
    const items = [];
    document.querySelectorAll('a[href], button, form').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'form') {
        const action = el.getAttribute('action') || '(server action)';
        const btn = el.querySelector('button, [type=submit]');
        const label = (btn?.textContent || '').trim();
        if (label) items.push({ kind: 'form', label, to: action });
        return;
      }
      const label = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
      if (!label) return;
      if (tag === 'a') items.push({ kind: 'link', label: label.slice(0, 60), to: el.getAttribute('href') });
      else items.push({ kind: 'button', label: label.slice(0, 60), to: el.getAttribute('type') || 'button' });
    });
    const seen = new Set();
    return items.filter((i) => {
      const key = i.kind + '|' + i.label + '|' + i.to;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });

  const heading = await p.evaluate(() => document.querySelector('h1')?.textContent?.trim() || '');
  index.push({ ...route, status, heading, url, file, controls: info });
  fs.writeFileSync(`${outDir}/index-${process.argv[3] || 'all'}.json`, JSON.stringify(index, null, 2));
  console.log(route.num, route.path, status, heading.slice(0, 40), 'controls=' + info.length);
}


await b.close();
