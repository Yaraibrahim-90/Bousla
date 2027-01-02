// Screenshot runner: logs in through the real UI and captures every batch-1 route.
// Usage: node scripts/shoot.mjs <stage1> <stage2> <taskId>
import { chromium } from "playwright-core";
import fs from "node:fs";

const [, , stage1, stage2, taskId] = process.argv;
const BASE = "http://localhost:3000";
const OUT = "/downloads/shots";

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});

const context = await browser.newContext({
  viewport: { width: 1110, height: 697 },
  deviceScaleFactor: 2,
  locale: "ar-EG",
  timezoneId: "Africa/Cairo",
});
const page = await context.newPage();

async function shot(name, url, { full = false, wait = 700 } = {}) {
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log("shot", name, page.url());
}

async function login(email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/app", { timeout: 20000 });
  await page.waitForTimeout(800);
}

// public screens
await shot("01-landing", "/");
await shot("02-signup", "/signup");

// student screens
await login("bousla.student@bousla.app", "BouslaTest2026!");
await shot("03-onboarding-field", "/onboarding/field");
await shot("04-today", "/app");
await shot("05-tracks", "/app/tracks");
await shot("06-track", "/app/track");
await shot("07-stage", `/app/stage/${stage2}`);
await shot("08-stage-sources", `/app/stage/${stage2}/sources`);
await shot("09-stage-time", `/app/stage/${stage2}/time`);
await shot("10-day-task", `/app/day/${taskId}`, { full: true });
await shot("11-submit", `/app/stage/${stage1}/submit`);

// admin screens
const admin = await browser.newContext({
  viewport: { width: 1110, height: 900 },
  deviceScaleFactor: 2,
  locale: "ar-EG",
  timezoneId: "Africa/Cairo",
});
const adminPage = await admin.newPage();
await adminPage.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await adminPage.fill('input[name="email"]', "bousla.admin@bousla.app");
await adminPage.fill('input[name="password"]', "BouslaAdmin2026!");
await adminPage.click('button[type="submit"]');
await adminPage.waitForURL("**/app", { timeout: 20000 });
for (const [name, url, full] of [
  ["12-admin-tracks", "/admin/tracks", false],
  ["13-admin-stage-sources", `/admin/stage/${stage2}/sources`, false],
]) {
  await adminPage.goto(BASE + url, { waitUntil: "domcontentloaded" });
  await adminPage.waitForTimeout(700);
  await adminPage.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log("shot", name, adminPage.url());
}

await browser.close();
console.log("done");
