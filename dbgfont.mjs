import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await (await b.newContext({viewport:{width:600,height:200}})).newPage();
await p.goto('http://localhost:3362/login',{waitUntil:'load'});
await p.evaluate(async ()=>{ await document.fonts.ready; });
const html = `<div style="background:#fff;padding:10px;font-size:80px;display:flex;gap:30px;align-items:center">
<span style="font-family:'Noto Kufi Arabic'">م</span>
<span style="font-family:'Noto Naskh Arabic',serif">م</span>
<span style="font-family:'Noto Kufi Arabic';font-weight:800">م</span>
<span style="font-family:'Noto Kufi Arabic';font-size:24px">م</span>
</div>`;
await p.evaluate((h)=>{document.body.innerHTML=h;},html);
await p.waitForTimeout(500);
await p.screenshot({path:'/workspace/shots/font-cmp.png', clip:{x:0,y:0,width:600,height:140}});
await b.close();
