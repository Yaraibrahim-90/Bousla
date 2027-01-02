import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const E2='qa.team.two@bousla-qa.dev', P2='Qa2-bousla-2027!';
const j = (r)=>r.json();
// 1. second account
const su = await fetch(`${SB}/auth/v1/signup`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:E2,password:P2})});
const suj = await su.json().catch(()=>null);
console.log('signup', su.status, suj?.user?.id ?? JSON.stringify(suj).slice(0,150));
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(j);
const T=tk.access_token;
const rest=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,t:await r.text()};};
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const login = async (ctx, email, password) => {
  const p = await ctx.newPage();
  await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
  await p.fill('input[name="email"]',email);
  await p.fill('input[name="password"]',password);
  await p.click('button:has-text("دخول")');
  try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
  return p;
};
const c1 = await b.newContext({viewport:{width:1110,height:697}});
const p1 = await login(c1,'yara.ibr0405@gmail.com',pass);
await p1.goto(B+'/app/community/new',{waitUntil:'load'}); await p1.waitForTimeout(1800);
await p1.fill('input[name="title_ar"]','تحدي ٣٠ يوم Python');
await p1.fill('input[name="daily_task_ar"]','اقرا جزء من مشروع صغير وطبقه');
await p1.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p1.waitForTimeout(3200);
const cid = p1.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
console.log('cid', cid);
// 2. second member joins and checks in with their own words
const c2 = await b.newContext({viewport:{width:1110,height:697}});
const p2 = await login(c2,E2,P2);
await p2.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p2.waitForTimeout(1800);
const joined = await p2.locator('button:has-text("انضم للتحدي")').count();
console.log('join button', joined, p2.url());
if (joined) { await p2.locator('button:has-text("انضم للتحدي")').first().click(); await p2.waitForTimeout(3000); }
await p2.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p2.waitForTimeout(1800);
await p2.locator('.chal-done summary').first().click(); await p2.waitForTimeout(400);
await p2.locator('.chal-done__form textarea').fill('راجعت الدرس التالت وحليت خمس تمارين.');
await p2.locator('.chal-done__form button:has-text("حفظ")').first().click(); await p2.waitForTimeout(3000);
// 3. first member checks in with her own words
await p1.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p1.waitForTimeout(1800);
const has = await p1.locator('.chal-done summary').count();
if (has) {
  await p1.locator('.chal-done summary').first().click(); await p1.waitForTimeout(400);
  await p1.locator('.chal-done__form textarea').fill('طبقت أول تمرين على الداتا وحفظت الملف.');
  await p1.locator('.chal-done__form button:has-text("حفظ")').first().click(); await p1.waitForTimeout(3000);
}
await p1.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p1.waitForTimeout(2200);
const h = await p1.content();
const rows = await rest(`challenge_checkins?challenge_id=eq.${cid}&select=user_id,day_on,note_ar`,'GET');
console.log('checkin rows seen by her', rows.t.slice(0,400));
console.log('her note on page', /طبقت أول تمرين/.test(h), 'their note on page', /راجعت الدرس التالت/.test(h), 'squad rows', await p1.locator('.squad').count(), 'daylog rows', await p1.locator('.daylog__row').count());
await p1.screenshot({path:'/workspace/shots/f3-chal.png', fullPage:true});
// 4. open the other member's page
const otherLink = p1.locator('.squad').filter({hasText:'راجعت الدرس التالت'}).first();
await otherLink.click(); await p1.waitForTimeout(2500);
const mh = await p1.content();
console.log('member page url', p1.url(), 'their note', /راجعت الدرس التالت/.test(mh), 'daylog', await p1.locator('.daylog__row').count());
await p1.screenshot({path:'/workspace/shots/f3-member.png', fullPage:true});
await rest(`challenges?id=eq.${cid}`,'DELETE');
console.log('cleaned', (await rest('challenges?select=id','GET')).t.slice(0,80));
await b.close();
