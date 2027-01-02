import { chromium } from 'playwright-core';
const TID='fef236f3-e848-4814-b43f-b79fe723aa5b';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({storageState:'.auth.json',viewport:{width:1280,height:900}});
const p=await c.newPage();
for (const [name,ord] of [['مرحلة تجريبية أ',1],['مرحلة تجريبية ب',2]]) {
  await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
  const ok=await p.evaluate(({tid,name,ord})=>{
    const forms=[...document.querySelectorAll('form')];
    const f=forms.find(f=>f.querySelector('input[name="track_id"][value="'+tid+'"]'));
    if(!f) return 'no-form';
    f.querySelector('input[name="name_ar"]').value=name;
    f.querySelector('input[name="ord"]').value=String(ord);
    const est=f.querySelector('input[name="est_minutes"]'); if(est) est.value='60';
    f.requestSubmit();
    return 'submitted';
  },{tid:TID,name,ord});
  console.log(name, ok);
  await p.waitForTimeout(3000);
}
await p.goto('http://localhost:3000/admin/tracks',{waitUntil:'networkidle'});
const t=await p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | '));
const i=t.indexOf('مسار تجريبي QA');
console.log('CARD:', t.slice(i,i+170));
await b.close();
