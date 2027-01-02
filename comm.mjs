import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(4500);
const btns = async () => (await p.$$eval('a.btn, button.btn, a.pill, button', els => els.map(e => (e.textContent||'').trim()).filter(Boolean))).slice(0,14);
// 1. create a challenge
await p.goto(B+'/app/community/new',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
await p.fill('input[name="title_ar"]','تحدي ٢٠ دقيقة كل يوم');
await p.fill('input[name="daily_task_ar"]','٢٠ دقيقة مراجعة');
await p.screenshot({path:'/workspace/shots/c0-new.png', fullPage:true});
await p.locator('button[type="submit"]').first().click(); await p.waitForTimeout(4000);
console.log('after create url', p.url());
console.log('creator buttons', JSON.stringify(await btns()));
await p.screenshot({path:'/workspace/shots/c1-creator.png', fullPage:true});
const chId = p.url().match(/challenge\/([0-9a-f-]+)/)?.[1];
console.log('challenge id', chId);
// 2. join it -> member view
const join = p.locator('button:has-text("انضم"), a:has-text("انضم")').first();
if (await join.count()) { await join.click(); await p.waitForTimeout(3500); }
console.log('member url', p.url());
console.log('member buttons', JSON.stringify(await btns()));
await p.screenshot({path:'/workspace/shots/c2-member.png', fullPage:true});
// 3. inside
await p.goto(B+`/app/community/challenge/${chId}/inside`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log('inside buttons', JSON.stringify(await btns()));
await p.screenshot({path:'/workspace/shots/c3-inside.png', fullPage:true});
// 4. create a group
await p.goto(B+'/app/community/groups/new',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
await p.fill('input[name="name_ar"]','مجموعة البايثون');
await p.fill('textarea[name="about_ar"]','بنذاكر بايثون مع بعض كل يوم بالليل');
await p.locator('button[type="submit"]').first().click(); await p.waitForTimeout(4000);
console.log('group url', p.url());
console.log('group creator buttons', JSON.stringify(await btns()));
await p.screenshot({path:'/workspace/shots/c4-group-created.png', fullPage:true});
const gId = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
await p.goto(B+`/app/community/group/${gId}`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
console.log('group member buttons', JSON.stringify(await btns()));
await p.screenshot({path:'/workspace/shots/c5-group-member.png', fullPage:true});
await p.goto(B+'/app/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/c6-community.png', fullPage:true});
console.log('CH', chId, 'GR', gId);
await b.close();
