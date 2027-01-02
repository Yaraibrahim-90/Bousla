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
const shot = async (name) => { await p.screenshot({path:`/workspace/shots/cs-${name}.png`, fullPage:true}); console.log('shot', name); };
// seed challenge A (she is in it)
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.fill('input[name="title_ar"]','تحدي ٣٠ يوم Python');
await p.fill('input[name="daily_task_ar"]','ساعة واحدة في اليوم — مشروع صغير كل أسبوع');
await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const chA = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
// seed challenge B (she is not in it)
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(1800);
await p.fill('input[name="title_ar"]','تحدي المراجعة النهائية');
await p.fill('input[name="daily_task_ar"]','مراجعة صفحة كل يوم قبل الامتحان');
await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const chB = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
await rest(`challenge_members?challenge_id=eq.${chB}&user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c`,'DELETE');
// seed groups
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(1800);
await p.fill('input[name="name_ar"]','مذاكرة تحليل البيانات');
await p.fill('textarea[name="about_ar"]','بنذاكر تحليل البيانات مع بعض، بنسأل ونراجع كل يوم بالليل.');
await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const gA = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
await p.locator('#ask .gcomposer__field').first().fill('أنا بدأت أطبق على داتا المبيعات، هشارك الملخص هنا.');
await p.locator('#ask .gcomposer__send').first().click(); await p.waitForTimeout(2500);
await p.locator('#ask .gcomposer__field').first().fill('مين عنده فكرة عن أنضف طريقة ننضف بيها الداتا؟');
await p.locator('#ask .gtoggle:has-text("سؤال")').first().click(); await p.waitForTimeout(200);
await p.locator('#ask .gcomposer__send').first().click(); await p.waitForTimeout(2600);
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(1800);
await p.fill('input[name="name_ar"]','مجموعة البايثون');
await p.fill('textarea[name="about_ar"]','بنتدرب على بايثون ونحل مسائل مع بعض.');
await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3000);
const gB = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
await rest(`group_members?group_id=eq.${gB}&user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c`,'DELETE');
// 01 community, 02 challenges list
await p.goto(B+'/app/community',{waitUntil:'load'}); await p.waitForTimeout(2400); await shot('01-community');
await shot('02-challenges-list');
// 03 create challenge
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.fill('input[name="title_ar"]','تحدي المذاكرة'); await p.fill('input[name="daily_task_ar"]','ساعة مذاكرة كل يوم'); await p.waitForTimeout(400);
await shot('03-create-challenge');
// 04 challenge non-member
await p.goto(B+`/app/community/challenge/${chB}`,{waitUntil:'load'}); await p.waitForTimeout(2300); await shot('04-challenge-nonmember');
// 05 challenge member
await p.goto(B+`/app/community/challenge/${chA}`,{waitUntil:'load'}); await p.waitForTimeout(2300); await shot('05-challenge-member');
// 06 groups list
await p.goto(B+'/app/community?tab=groups',{waitUntil:'load'}); await p.waitForTimeout(2300); await shot('06-groups-list');
// 07 create group
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.fill('input[name="name_ar"]','مجموعة الإحصاء'); await p.fill('textarea[name="about_ar"]','بنذاكر الإحصاء مع بعض كل أسبوع.'); await p.waitForTimeout(300);
await shot('07-create-group');
// 08 group non-member
await p.goto(B+`/app/community/group/${gB}`,{waitUntil:'load'}); await p.waitForTimeout(2300); await shot('08-group-nonmember');
// 09 group member
await p.goto(B+`/app/community/group/${gA}`,{waitUntil:'load'}); await p.waitForTimeout(2400); await shot('09-group-member');
const h=await p.content();
console.log('member page: pinned', /cmt-question/.test(h), 'bubble', /bubble__body/.test(h), 'letter', (h.match(/grp-band__mark[^>]*>([^<]*)</)||[])[1]);
await rest('challenges?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
await rest('groups?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
console.log('left', JSON.stringify((await rest('groups?select=id','GET')).j), JSON.stringify((await rest('challenges?select=id','GET')).j));
await b.close();
