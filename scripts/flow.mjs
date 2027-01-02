// End-to-end flow test with the empty test student: enroll → pick source → plan → finish a task → submit a project.
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const out = [];
const log = (m) => { out.push(m); console.log(m); };

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "ar-EG" });
const page = await context.newPage();
page.on("console", (m) => { if (m.type() === "error") log("console error: " + m.text()); });

try {
  // login as the empty student
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.fill('input[name="email"]', "bousla.flow@bousla.app");
  await page.fill('input[name="password"]', "BouslaTest2026!");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/app", { timeout: 20000 });
  log("login ok: " + page.url());

  // onboarding -> field -> track -> enroll
  await page.goto(`${BASE}/onboarding/field`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "اختار بنفسي" }).click();
  await page.getByRole("button", { name: /تحليل البيانات/ }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "ابدأ المسار" }).first().click();
  await page.waitForURL("**/sources", { timeout: 25000 });
  const stageUrl = page.url();
  const stageId = stageUrl.match(/stage\/([0-9a-f-]+)\//)[1];
  log("enrolled, redirected to sources: " + stageUrl);

  // pick the first source and continue
  await page.getByRole("button", { name: /اختار المصدر/ }).click();
  await page.waitForURL("**/time", { timeout: 25000 });
  log("source chosen, on time page");

  // set 40 minutes a day, then build the plan
  await page.getByRole("button", { name: /٤٠/ }).click();
  await page.getByRole("button", { name: "اعمل الخطة" }).click();
  await page.waitForURL("**/app", { timeout: 25000 });
  await page.waitForTimeout(600);
  const heroTitle = await page.locator(".today-hero__title").first().innerText();
  log("plan built, today shows: " + heroTitle.trim());

  // open the task, answer whatever quiz is there, upload a proof, finish
  await page.getByRole("link", { name: /ابدأ الدرس/ }).click();
  await page.waitForURL("**/app/day/**", { timeout: 25000 });
  const taskId = page.url().split("/day/")[1];
  const groups = await page.locator(".quiz-q").count();
  for (let i = 0; i < groups; i += 1) {
    await page.locator(".quiz-q").nth(i).locator('input[type="radio"]').first().check();
  }
  log("quiz groups on task: " + groups);

  await page.setInputFiles('input[name="proof"]', "/tmp/proof.png");
  await page.getByRole("button", { name: "خلصت" }).click();
  await page.waitForURL(/\/app(\?|$)/, { timeout: 30000 });
  log("task finished, back on: " + page.url());

  // project submit
  await page.goto(`${BASE}/app/stage/${stageId}/submit`, { waitUntil: "domcontentloaded" });
  await page.setInputFiles('input[name="file"]', "/tmp/proof.png");
  await page.fill('textarea[name="note"]', "شغلي في المرحلة الأولى، جاهز للمراجعة.");
  await page.getByRole("button", { name: "سلّم المشروع" }).click();
  await page.waitForURL("**submitted=1", { timeout: 30000 });
  log("project submitted: " + page.url());

  // stage page reflects the submission
  await page.goto(`${BASE}/app/stage/${stageId}`, { waitUntil: "domcontentloaded" });
  const stageBody = await page.locator("body").innerText();
  log("stage shows pending: " + /مستني المراجعة/.test(stageBody));
  log("stage shows done lessons: " + /من .* دروس/.test(stageBody));
} catch (error) {
  log("FAILED: " + error.message);
  await page.screenshot({ path: "/downloads/shots/flow-failure.png", fullPage: true });
}

await browser.close();
fs.writeFileSync("/tmp/flow-result.txt", out.join("\n"));
console.log("---- done ----");
