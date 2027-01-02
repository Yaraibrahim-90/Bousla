import { chromium } from 'playwright-core';
import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const ids = JSON.parse(fs.readFileSync('/workspace/shots/ids.json','utf8'));
const B='http://localhost:3317';
const SB=process.env.SB,K=process.env.K,TOK=process.env.TOK;
const rest=(p,m,b)=>fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${TOK}`,'Content-Type':'application/json',Prefer:'return=representation'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
// cleanup the test content first
console.log('ideas cleared:', (await rest(`stages?id=eq.${ids.stage}`,'PATCH',{project_ideas:[]}))[0].project_ideas);
console.log('choice cleared:', JSON.stringify(await rest(`project_choices?stage_id=eq.${ids.stage}`,'DELETE')));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const c = await b.newContext({viewport:{width:1110,height:697}});
const p = await c.newPage();
await p.goto(B+'/login',{waitUntil:'domcontentloaded'});
await p.fill('input[name="email"]','yara.ibr0405@gmail.com');
await p.fill('input[name="password"]',pass);
await p.click('form:has(input[name="password"]) button[type="submit"]'); await p.waitForTimeout(5000);
const routes=[['النهاردة','/app'],['المرحلة','/app/stage/'+ids.stage],['الجزء','/app/day/'+ids.task],['مساري','/app/me'],['الأدمن','/admin']];
for (const [name,path] of routes) {
  const rows=[];
  for (let i=0;i<4;i++){
    const t0=Date.now();
    const res = await p.goto(B+path,{waitUntil:'commit',timeout:60000});
    const ttfb = Date.now()-t0;
    const timing = res.request().timing();
    await p.waitForTimeout(50);
    rows.push({ttfb, server: Math.round((timing.responseStart||0)-(timing.requestStart||0))});
  }
  rows.sort((a,b)=>a.server-b.server);
  console.log(name.padEnd(8), 'server', rows[1].server+'ms', '| ttfb', rows[1].ttfb+'ms', '| all server', rows.map(r=>r.server).join(','));
}
// the part screen again with the youtube embed blocked
await c.route(/youtube|ytimg|google/, r=>r.abort());
const t0=Date.now();
await p.goto(B+'/app/day/'+ids.task,{waitUntil:'domcontentloaded',timeout:60000});
console.log('الجزء with the embed blocked:', Date.now()-t0+'ms');
await b.close();
