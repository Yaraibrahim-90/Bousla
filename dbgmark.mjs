import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const B='http://localhost:3362';
const tk = await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(r=>r.json());
const T=tk.access_token;
const rest=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,j:await r.json().catch(()=>null)};};
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:1110,height:697}})).newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('button:has-text("دخول")');
try { await p.waitForURL('**/app**',{timeout:20000}); } catch {}
await p.goto(B+'/app/community/groups/new',{waitUntil:'load'}); await p.waitForTimeout(2000);
await p.fill('input[name="name_ar"]','مذاكرة تحليل البيانات');
await p.fill('textarea[name="about_ar"]','بنذاكر مع بعض.');
await p.locator('form:has(input[name="name_ar"]) button[type="submit"]').first().click(); await p.waitForTimeout(3400);
const gid = p.url().match(/group\/([0-9a-f-]+)/)?.[1];
const info = await p.evaluate(()=>{
  const el=document.querySelector('.grp-band__mark');
  if(!el) return null;
  const cs=getComputedStyle(el);
  return {text: el.textContent, codes:[...el.textContent].map(c=>c.codePointAt(0).toString(16)), font: cs.fontFamily, weight: cs.fontWeight, fonts: [...document.fonts].map(f=>f.family+' '+f.status).slice(0,10)};
});
console.log(JSON.stringify(info));
const el = p.locator('.grp-band__mark');
await el.screenshot({path:'/workspace/shots/mark-only.png'});
// render the same char in two known fonts for comparison
await p.evaluate(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;background:#fff;padding:8px;z-index:99999;font-size:32px';d.innerHTML='<span style="font-family:\'Noto Kufi Arabic\',sans-serif">م</span><span style="font-family:system-ui">م</span><span style="font-family:\'Noto Kufi Arabic\',sans-serif">ة</span>';document.body.appendChild(d);});
await p.screenshot({path:'/workspace/shots/mark-cmp.png', clip:{x:0,y:0,width:260,height:80}});
await rest(`groups?id=eq.${gid}`,'DELETE');
await b.close();
