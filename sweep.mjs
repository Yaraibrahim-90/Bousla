import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3341';
const routes = [
 ['/app'],['/app/tracks'],['/app/tracks?tab=courses'],['/app/languages'],['/app/me'],['/app/me/plan'],
 ['/app/me/courses'],['/app/me/projects'],['/app/me/progress'],['/app/community'],['/app/community?tab=groups'],
 ['/app/profile'],['/app/settings'],['/app/notifications'],['/app/courses'],
 ['/app/stage/'+ids.stage],['/app/stage/'+ids.stage+'/sources'],['/app/stage/'+ids.stage+'/submit'],['/app/stage/'+ids.stage+'/quiz'],
 ['/app/day/'+ids.task],['/plan/'+ids.stage],['/today'],
 ['/admin'],['/admin/students'],['/admin/tracks'],['/admin/sources'],['/admin/courses'],['/admin/community'],
 ['/admin/projects'],['/admin/reviews'],['/admin/stats'],['/admin/notifications'],['/admin/quizzes'],['/admin/suggestions'],
];
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(5000);
const bad = [];
for (const [path] of routes) {
  const r = await p.goto(B+path,{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForTimeout(900);
  const o = await p.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  const over = o.s - o.c;
  if (over > 2) bad.push(`${path} -> +${over}px (${o.s})`);
  console.log(String(r.status()).padEnd(3), path.padEnd(42), over > 2 ? `OVERFLOW +${over}` : 'ok');
}
console.log('--- overflowing:', bad.length ? bad.join(' | ') : 'none');
await b.close();
