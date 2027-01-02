import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=async(p,m)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'}});return {s:r.status,t:await r.text()};};
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2200);
await p.fill('.gnew input.input','شلة تحليل البيانات — دفعة ديسمبر');
await p.fill('.gnew textarea.input','بنراجع وبنذاكر مع بعض.');
// «بدعوة بس» for مين يدخل
await p.locator('.gnew-block:has(.gnew-label:text("مين يدخل")) .gnew-chip', {hasText:'بدعوة بس'}).first().click();
// one extra rule
await p.locator('.gnew-rule').fill('نسلّم التمرين قبل الجمعة');
await p.locator('.gnew-chip--ghost', {hasText:'+ قاعدة'}).click();
await p.waitForTimeout(400);
await p.locator('.gnew-foot__cta').click(); await p.waitForTimeout(3600);
const gid = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
console.log('gid', gid, 'url', p.url());
await p.goto(B+`/app/community/group/${gid}`,{waitUntil:'load'}); await p.waitForTimeout(2200);
const h = await p.content();
const meta = (h.match(/grp-band__meta[^>]*>([^<]*)</)||[])[1] || '';
console.log('meta', meta.replace(/\s+/g,' ').trim());
console.log('has invite label', /بدعوة بس/.test(meta), 'has rule', /نسلّم التمرين/.test(h));
await p.screenshot({path:'/workspace/shots/f7-gsaved.png', fullPage:true});
console.log('db', (await rest(`groups?id=eq.${gid}&select=id,name_ar,kind,track_id,join_mode,write_mode,rules_ar`,'GET')).t.slice(0,300));
await rest(`groups?id=eq.${gid}`,'DELETE');
await b.close();
