import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B = 'http://localhost:3312';
const SB = process.env.SB, K = process.env.K, TOK = process.env.TOK;
const ENR = ids.enrollment.id, STAGE = ids.stage;
const OTHER_SOURCE = 'a08674ee-6dce-40c0-b944-bb748e172029';
const OWN_SOURCE = '13bf2fd6-2597-4b0e-a1f3-5f7538d20efc';
const PART2 = 'e921a913-112b-4b1d-b342-4cfc04982327';
const DAY2 = '6432ecd6-e5f0-4e7a-a0b0-f4f5b7497c79';
const rest = (path, method, body) => fetch(`${SB}/rest/v1/${path}`, {
  method, headers: { apikey: K, Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
  body: body ? JSON.stringify(body) : undefined,
});
const sp = async () => (await rest(`source_parts?id=eq.${PART2}&select=start_seconds`, 'GET')).json();
const chosen = async () => (await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}&select=chosen_source_id`, 'GET')).json();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
const txt = async () => (await p.innerText('body')).replace(/\s+/g,' ');
await p.goto(B + '/login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
await p.fill('input[name="password"]', pass);
await p.click('button[type="submit"]');
await p.waitForTimeout(5000);
try {
  // A) admin writes a pinned start time through the real form
  await p.goto(B + `/admin/stage/${STAGE}/parts`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const names = await p.$$eval('input[type="number"]', els => els.map(e => e.name));
  console.log('PARTS inputs:', names.length, names.slice(0,3));
  await p.fill(`input[name="start_${PART2}"]`, '3600');
  await p.click('button[type="submit"]');
  await p.waitForTimeout(3000);
  console.log('AFTER SAVE db:', JSON.stringify(await sp()), '| notice:', (await txt()).includes('اتحفظ'));
  await p.screenshot({ path: '/workspace/shots/v12-adm-parts.png', fullPage: true });

  // B) the part screen reads it when the day maps onto that part
  await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}`, 'PATCH', { chosen_source_id: OTHER_SOURCE });
  await p.goto(B + '/app/day/' + DAY2, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2500);
  const srcOn = await p.$$eval('iframe', els => els.map(e => e.getAttribute('src')));
  await p.screenshot({ path: '/workspace/shots/v12-day-pinned.png', fullPage: true });
  console.log('DAY2 pinned iframe:', JSON.stringify(srcOn));
} finally {
  await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}`, 'PATCH', { chosen_source_id: OWN_SOURCE });
  console.log('REVERT chosen ->', JSON.stringify(await chosen()));
}
// C) back to normal, and the estimate is what drives the video again
await p.goto(B + '/app/day/' + DAY2, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2200);
const srcOff = await p.$$eval('iframe', els => els.map(e => e.getAttribute('src')));
console.log('DAY2 normal iframe:', JSON.stringify(srcOff));
// D) put the pinned value back to zero
await p.goto(B + `/admin/stage/${STAGE}/parts`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1200);
await p.fill(`input[name="start_${PART2}"]`, '0');
await p.click('button[type="submit"]');
await p.waitForTimeout(2500);
console.log('AFTER REVERT db:', JSON.stringify(await sp()));
// E) project ideas: save one through the admin form, see it on the student screen, then clear it
await p.goto(B + `/admin/stage/${STAGE}`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
await p.fill('input[name="idea1_title"]', 'لوحة متابعة مصاريفك');
await p.fill('textarea[name="idea1_steps"]', 'نزّلي مصاريف شهر في شيت\nاعملي جدول بيفرّق بين الداخل والخارج\nارسمي رسمة بتوريكي أكبر بند بتصرفي فيه');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3000);
const ideasDb = await (await rest(`stages?id=eq.${STAGE}&select=project_ideas`, 'GET')).json();
console.log('IDEAS db:', JSON.stringify(ideasDb));
await p.goto(B + `/app/stage/${STAGE}/submit`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2000);
await p.screenshot({ path: '/workspace/shots/v12-ideas-filled.png', fullPage: true });
console.log('SUBMIT with idea:', (await txt()).slice(250, 800));
await p.goto(B + `/admin/stage/${STAGE}`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1200);
await p.fill('input[name="idea1_title"]', '');
await p.fill('textarea[name="idea1_steps"]', '');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3000);
console.log('IDEAS after clear:', JSON.stringify(await (await rest(`stages?id=eq.${STAGE}&select=project_ideas`, 'GET')).json()));
await p.goto(B + `/app/stage/${STAGE}/submit`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2000);
await p.screenshot({ path: '/workspace/shots/v12-submit.png', fullPage: true });
console.log('SUBMIT empty:', (await txt()).slice(250, 650));
await p.goto(B + '/app/me/plan', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2200);
await p.screenshot({ path: '/workspace/shots/v12-plan.png', fullPage: true });
await b.close();
