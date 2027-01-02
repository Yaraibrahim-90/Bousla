import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'}}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
// free challenge -> 39 without leaderboard, 42 without دعوة شلة
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.fill('input[name="title_ar"]','تحدي ٣٠ يوم Python');
await p.fill('input[name="daily_task_ar"]','ساعة واحدة في اليوم — مشروع صغير كل أسبوع');
await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const freeId = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
await p.screenshot({path:'/workspace/shots/n42.png', fullPage:true});
console.log('42 no invite', !/دعوة شلة/.test(await p.content()), 'share', /شاركنا التحدي/.test(await p.content()));
await rest(`challenge_members?challenge_id=eq.${freeId}&user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c`,'DELETE');
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2200);
const h39=await p.content();
console.log('39 no leaderboard', !/لوحة المتصدرين/.test(h39));
await p.screenshot({path:'/workspace/shots/n39.png', fullPage:true});
// track-linked challenge: seed via REST with track_id
const trackId='32befd1e-9f91-43cc-ae99-3493f982a19b';
const ins = await rest('challenges','POST',{title_ar:'تحدي مسار تحليل البيانات',daily_task_ar:null,days:30,minutes_per_day:60,is_official:true,starts_at:null,track_id:trackId,created_by:null});
console.log('seed track challenge', ins.s, ins.j?.[0]?.id ?? JSON.stringify(ins.j).slice(0,120));
const tid = ins.j?.[0]?.id;
if (tid) {
  await p.goto(B+`/app/community/challenge/${tid}`,{waitUntil:'load'}); await p.waitForTimeout(2200);
  await p.screenshot({path:'/workspace/shots/n41-track.png', fullPage:true});
  const h=await p.content();
  console.log('track task shown', /من خطة مسار/.test(h), 'label', (h.match(/تحدي النهاردة: ([^<]*)</)||[])[1]);
}
await rest('challenges?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
await rest(`challenges?id=eq.${tid}`,'DELETE');
console.log('left', JSON.stringify((await rest('challenges?select=id','GET')).j));
await b.close();
