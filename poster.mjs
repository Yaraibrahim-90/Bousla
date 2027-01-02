import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--allow-file-access-from-files']});
const p = await (await b.newContext({viewport:{width:1200,height:840}, deviceScaleFactor:2})).newPage();
await p.goto('file:///workspace/bousla/poster.html',{waitUntil:'load'});
await p.waitForTimeout(900);
await p.screenshot({path:'/workspace/shots/poster-bousla.png'});
await b.close();
