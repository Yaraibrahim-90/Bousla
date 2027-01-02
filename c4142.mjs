import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'}}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
// empty state of deck 40 first (no challenges exist)
await p.goto(B+'/app/community/join',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/cm40-empty.png', fullPage:true});
console.log('40 empty', /مفيش تحديات مفتوحة/.test(await p.content()));
// create one challenge, then drop her membership so we see the pre-join page (deck 41)
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.fill('input[name="title_ar"]','تحدي ٣٠ يوم Python');
await p.fill('input[name="daily_task_ar"]','ساعة واحدة في اليوم — مشروع صغير كل أسبوع');
await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const cid = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
console.log('cid', cid);
await rest(`challenge_members?challenge_id=eq.${cid}&user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c`,'DELETE');
await p.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/cm41.png', fullPage:true});
const h41=await p.content();
console.log('41', /انضم للتحدي/.test(h41), /هنتزم بيه/.test(h41), /لو ختمته/.test(h41));
// join -> deck 42
await p.locator('form:has(input[name="challenge_id"]) button:has-text("انضم للتحدي")').first().click(); await p.waitForTimeout(3200);
await p.goto(B+`/app/community/challenge/${cid}`,{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/cm42.png', fullPage:true});
const h42=await p.content();
console.log('42', /أيام التحدي/.test(h42), /يوم خلصته/.test(h42), /شلتك/.test(h42), /ابدأ/.test(h42));
await rest('challenges?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
console.log('left', JSON.stringify((await rest('challenges?select=id','GET')).j));
await b.close();
