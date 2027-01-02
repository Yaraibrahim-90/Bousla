import fs from 'fs';
const st=JSON.parse(fs.readFileSync('.auth.json','utf8'));
const cookie=st.cookies.filter(c=>c.domain.includes('localhost')).map(c=>`${c.name}=${c.value}`).join('; ');
const routes=['/admin','/admin/tracks','/admin/stages','/admin/students','/admin/reviews','/admin/stats','/admin/notifications','/admin/tracks/new','/admin/stage/03b88973-7e45-431d-a664-015196451e1e','/admin/stages/03b88973-7e45-431d-a664-015196451e1e/preview','/admin/stage/03b88973-7e45-431d-a664-015196451e1e/sources','/admin/track/32befd1e-9f91-43cc-ae99-3493f982a19b','/admin/tracks/32befd1e-9f91-43cc-ae99-3493f982a19b','/admin/students/3bdb13d6-19e7-46a9-8407-763d43b29a3c','/admin/stage/03b88973-7e45-431d-a664-015196451e1e/questions','/admin/fields','/admin/sources'];
for (const r of routes){
  try{
    const res=await fetch('http://localhost:3000'+r,{headers:{cookie},redirect:'manual'});
    const body=await res.text();
    const dead = /This page could not be found|404/.test(body) ? ' <== 404 PAGE' : '';
    console.log(res.status, r, dead);
  }catch(e){ console.log('ERR', r, e.message.slice(0,40)); }
}
