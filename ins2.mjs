import { chromium } from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1110,height:697}});
const p=await c.newPage();
await p.goto('http://localhost:3000/app/stage/03b88973-7e45-431d-a664-015196451e1e/sources',{waitUntil:'networkidle'});
await p.waitForTimeout(500);
// open first source details to show the new link
const more = p.locator('.src-row__more').first();
if (await more.count()) { await more.click(); await p.waitForTimeout(500); }
const link = p.locator('a:has-text("شوف إيه اللي جواه")').first();
console.log('link count', await p.locator('a:has-text("شوف إيه اللي جواه")').count());
await p.screenshot({path:'/workspace/shots/app-sources-v2.png', fullPage:true});
await b.close();
