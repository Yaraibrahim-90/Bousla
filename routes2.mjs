import fs from 'fs';
const st=JSON.parse(fs.readFileSync('.auth.json','utf8'));
const cookie=st.cookies.filter(c=>c.domain.includes('localhost')).map(c=>`${c.name}=${c.value}`).join('; ');
const T='32befd1e-9f91-43cc-ae99-3493f982a19b', S='03b88973-7e45-431d-a664-015196451e1e', U='3bdb13d6-19e7-46a9-8407-763d43b29a3c';
const routes=['/admin','/admin/students','/admin/tracks','/admin/sources','/admin/quizzes','/admin/projects','/admin/reviews','/admin/stats','/admin/notifications','/admin/tracks/new',`/admin/tracks/${T}`,`/admin/tracks/${T}/stages`,`/admin/stage/${S}`,`/admin/stage/${S}/sources`,`/admin/stage/${S}/questions`,`/admin/stages/${S}/preview`,`/admin/students/${U}`,'/app','/app/me','/today','/app/track','/app/profile','/app/settings','/plan/'+S,'/plan/'+S+'/ready','/app/stage/'+S,'/app/stage/'+S+'/sources','/app/stage/'+S+'/change-source','/app/stage/'+S+'/inside','/app/stage/'+S+'/submit'];
for (const r of routes){
  let out='ERR';
  for (let i=0;i<2;i++){
    try{ const res=await fetch('http://localhost:3000'+r,{headers:{cookie},redirect:'manual'}); out=res.status; break; }catch(e){ out='ERR '+e.message.slice(0,20); }
  }
  console.log(String(out).padEnd(4), r);
}
