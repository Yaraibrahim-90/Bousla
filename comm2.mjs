import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(async r=>({s:r.status,j:await r.json().catch(()=>null)}));
// seed three open challenges
await rest(`challenges?title_ar=like.*تحدي*`,'DELETE');
const seed=[
 {title_ar:'تحدي ٣٠ يوم Python',daily_task_ar:'ساعة واحدة في اليوم — مشروع صغير كل أسبوع',days:30,minutes_per_day:30,is_official:true,starts_at:'2027-01-03'},
 {title_ar:'تحدي المراجعة النهائية',daily_task_ar:'مراجعة صفحة كل يوم قبل الامتحان',days:14,minutes_per_day:10,is_official:false,starts_at:null},
 {title_ar:'تحدي القراءة اليومي',daily_task_ar:'اقرا صفحة في اليوم',days:11,minutes_per_day:10,is_official:true,starts_at:null},
];
for (const row of seed) await rest('challenges','POST',row);
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")'); await p.waitForTimeout(4500);
// state 39: not in a challenge
await p.goto(B+'/app/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/cm39.png', fullPage:true});
console.log('39 ok', /لسه مش في تحدي/.test(await p.content()));
// deck 40
await p.goto(B+'/app/community/join',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.screenshot({path:'/workspace/shots/cm40.png', fullPage:true});
console.log('40 ok');
// state 38: join one
await p.goto(B+'/app/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.locator('form button:has-text("انضم")').first().click(); await p.waitForTimeout(3500);
await p.goto(B+'/app/community',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.screenshot({path:'/workspace/shots/cm38.png', fullPage:true});
const h=await p.content();
console.log('38 banner', /افتح تحدي الأصدقاء/.test(h), 'rank', /مرتبتك/.test(h), 'lb rows', (h.match(/cmt-lb__row/g)||[]).length);
await b.close();
