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
// A. create-challenge form (44) with a title typed so the live line shows
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.fill('input[name="title_ar"]','تحدي المذاكرة');
await p.fill('input[name="daily_task_ar"]','ساعة مذاكرة كل يوم');
await p.screenshot({path:'/workspace/shots/f44.png', fullPage:true});
console.log('44 summary', ((await p.content()).match(/كده التحدي هيطلع: ([^<]*)</)||[])[1]);
// B. create-group form
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/gnew.png', fullPage:true});
console.log('group form', /name_ar/.test(await p.content()));
// C. group intro before joining: create a group, then drop her membership
await p.fill('input[name="name_ar"]','مذاكرة تحليل البيانات');
await p.fill('textarea[name="about_ar"]','بنذاكر تحليل البيانات مع بعض، بنسأل ونراجع كل يوم بالليل.');
await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3200);
const gid = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
await rest(`group_members?group_id=eq.${gid}&user_id=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c`,'DELETE');
await p.goto(B+`/app/community/group/${gid}`,{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/gintro.png', fullPage:true});
const h=await p.content();
console.log('intro', /انضم للمجموعة/.test(h), /بتدرسوا من إيه/.test(h), /الأعضاء/.test(h));
await rest(`groups?id=eq.${gid}`,'DELETE');
// D. plan-linked challenge: minutes gone
await p.goto(B+'/app/community/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.locator('button:has-text("من رود ماب")').first().click(); await p.waitForTimeout(500);
await p.locator('.adm-chip:has-text("تحليل البيانات")').first().click(); await p.waitForTimeout(300);
await p.fill('input[name="title_ar"]','تحدي مسار تحليل البيانات');
await p.locator('form:has(input[name="title_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3300);
const cid = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
await p.screenshot({path:'/workspace/shots/n41b-track.png', fullPage:true});
const h2=await p.content();
console.log('plan-linked: no minutes in banner', !/دقيقة في اليوم/.test(h2), 'btn', /ابدأ الجزء/.test(h2), 'rules', /جزء واحد في اليوم من خطتك/.test(h2));
await rest('challenges?created_by=eq.3bdb13d6-19e7-46a9-8407-763d43b29a3c','DELETE');
console.log('left groups', JSON.stringify((await rest('groups?select=id','GET')).j), 'challenges', JSON.stringify((await rest('challenges?select=id','GET')).j));
await b.close();
