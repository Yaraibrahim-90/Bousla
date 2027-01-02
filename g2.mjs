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
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.fill('input[name="name_ar"]','مذاكرة تحليل البيانات');
await p.fill('textarea[name="about_ar"]','بنذاكر تحليل البيانات مع بعض، بنسأل ونراجع كل يوم بالليل.');
await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3600);
const gid = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
// post a normal message
await p.locator('#ask .gcomposer__field').first().fill('أنا بدأت أطبق على داتا المبيعات، هشارك الملخص هنا.');
await p.locator('#ask .gcomposer__send').first().click(); await p.waitForTimeout(2800);
// post a question via the toggle
await p.locator('#ask .gcomposer__field').first().fill('مين عنده فكرة عن أنضف طريقة ننضف بيها الداتا؟');
await p.locator('#ask .gtoggle:has-text("سؤال")').first().click(); await p.waitForTimeout(200);
await p.locator('#ask .gcomposer__send').first().click(); await p.waitForTimeout(2800);
await p.goto(B+`/app/community/group/${gid}`,{waitUntil:'load'}); await p.waitForTimeout(2300);
const h=await p.content();
console.log('bubble', /bubble__body/.test(h), 'question pinned', /cmt-question/.test(h), 'one composer', (h.match(/gcomposer__field/g)||[]).length);
await p.screenshot({path:'/workspace/shots/m-group4.png', fullPage:true});
await rest(`groups?id=eq.${gid}`,'DELETE');
console.log('left', JSON.stringify((await rest('groups?select=id','GET')).j));
await b.close();
