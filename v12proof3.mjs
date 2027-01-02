import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B = 'http://localhost:3312';
const SB = process.env.SB, K = process.env.K, TOK = process.env.TOK;
const ENR = ids.enrollment.id, STAGE = ids.stage;
const OTHER = 'a08674ee-6dce-40c0-b944-bb748e172029';
const OWN = '13bf2fd6-2597-4b0e-a1f3-5f7538d20efc';
const PART2 = 'e921a913-112b-4b1d-b342-4cfc04982327';
const DAY2 = '6432ecd6-e5f0-4e7a-a0b0-f4f5b7497c79';
const rest = (path, method, body) => fetch(`${SB}/rest/v1/${path}`, {
  method, headers: { apikey: K, Authorization: `Bearer ${TOK}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
  body: body ? JSON.stringify(body) : undefined }).then(r => r.json());
const sp = () => rest(`source_parts?id=eq.${PART2}&select=start_seconds`, 'GET');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const c = await b.newContext({ viewport: { width: 1110, height: 697 } });
const p = await c.newPage();
const txt = async () => (await p.innerText('body')).replace(/\s+/g, ' ');
const login = async () => {
  await p.goto(B + '/login', { waitUntil: 'domcontentloaded' });
  await p.fill('input[name="email"]', 'yara.ibr0405@gmail.com');
  await p.fill('input[name="password"]', pass);
  await p.click('form button[type="submit"]');
  await p.waitForTimeout(5000);
};
const savePart = async (value) => {
  await p.goto(B + `/admin/stage/${STAGE}/parts`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.fill(`input[name="start_${PART2}"]`, String(value));
  await p.click('form:has(input[type="number"]) button[type="submit"]');
  await p.waitForTimeout(3500);
};
await login();
try {
  await savePart(3600);
  console.log('A) save 3600 -> db', JSON.stringify(await sp()), '| notice', (await txt()).includes('اتحفظ'), '| url', p.url());
  await p.screenshot({ path: '/workspace/shots/v12-adm-parts.png', fullPage: true });

  await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}`, 'PATCH', { chosen_source_id: OTHER });
  await p.goto(B + '/app/day/' + DAY2, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2800);
  console.log('B) day2 with pinned part -> iframe', JSON.stringify(await p.$$eval('iframe', e => e.map(x => x.getAttribute('src')))));
  await p.screenshot({ path: '/workspace/shots/v12-day-pinned.png', fullPage: true });
} finally {
  await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}`, 'PATCH', { chosen_source_id: OWN });
  console.log('   revert chosen ->', JSON.stringify(await rest(`stage_progress?enrollment_id=eq.${ENR}&stage_id=eq.${STAGE}&select=chosen_source_id`, 'GET')));
}
await p.goto(B + '/app/day/' + DAY2, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
console.log('C) day2 normal -> iframe', JSON.stringify(await p.$$eval('iframe', e => e.map(x => x.getAttribute('src')))));
await savePart(0);
console.log('D) save 0 -> db', JSON.stringify(await sp()));

await p.goto(B + `/admin/stage/${STAGE}`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
await p.fill('input[name="idea1_title"]', 'لوحة متابعة مصاريفك');
await p.fill('textarea[name="idea1_steps"]', 'نزّلي مصاريف شهر في شيت\nاعملي جدول بيفرّق بين الداخل والخارج\nارسمي رسمة بتوريكي أكبر بند بتصرفي فيه');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3500);
console.log('E) ideas db', JSON.stringify(await rest(`stages?id=eq.${STAGE}&select=project_ideas`, 'GET')));
await p.goto(B + `/app/stage/${STAGE}/submit`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2000);
await p.screenshot({ path: '/workspace/shots/v12-ideas-filled.png', fullPage: true });
console.log('   submit page:', (await txt()).slice(230, 760));
await p.goto(B + `/admin/stage/${STAGE}`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(1500);
await p.fill('input[name="idea1_title"]', '');
await p.fill('textarea[name="idea1_steps"]', '');
await p.click('form:has(input[name="idea1_title"]) button[type="submit"]');
await p.waitForTimeout(3500);
console.log('F) ideas cleared ->', JSON.stringify(await rest(`stages?id=eq.${STAGE}&select=project_ideas`, 'GET')));
await p.goto(B + `/app/stage/${STAGE}/submit`, { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2000);
await p.screenshot({ path: '/workspace/shots/v12-submit.png', fullPage: true });
await p.goto(B + '/app/me/plan', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
await p.screenshot({ path: '/workspace/shots/v12-plan.png', fullPage: true });
await b.close();
