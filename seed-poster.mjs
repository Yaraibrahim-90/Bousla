import fs from 'fs';
const pass = fs.readFileSync('/home/sandbox/.vault/bousla-app-account-69fff6/password','utf8').trim();
const SB='https://hyeihittxjbtrpzmyxvm.supabase.co', K='sb_publishable_xmxpvomBNx0rPmYsMoXLkA_D_rZt_T0';
const HER='3bdb13d6-19e7-46a9-8407-763d43b29a3c';
const P2='Qa2-bousla-2027!';
const accts=[{email:'qa.team.two@bousla-qa.dev',pw:P2,name:'منة شريف'},{email:'qa.team.three@bousla-qa.dev',pw:P2,name:'سيف عادل'},{email:'qa.team.four@bousla-qa.dev',pw:P2,name:'نور حسن'}];
const j=(r)=>r.json();
const tk=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:'yara.ibr0405@gmail.com',password:pass})}).then(j);
const T=tk.access_token;
const rest=async(p,m,body)=>{const r=await fetch(`${SB}/rest/v1/${p}`,{method:m,headers:{apikey:K,Authorization:`Bearer ${T}`,'Content-Type':'application/json','Prefer':'return=representation'},body:body?JSON.stringify(body):undefined});return {s:r.status,t:await r.text()};};
const ids={};
for (const a of accts){
  await fetch(`${SB}/auth/v1/signup`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:a.email,password:a.pw})});
  const t=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify({email:a.email,password:a.pw})}).then(j);
  ids[a.email]=t.user?.id;
  if(t.user?.id){ await rest(`profiles?id=eq.${t.user.id}`,'PATCH',{name:a.name}); }
}
console.log('ids', JSON.stringify(ids));
// challenge
const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const start=new Date(Date.now()-6*86400000).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const ch=await rest('challenges','POST',{title_ar:'تحدي ٣٠ يوم تحليل البيانات',daily_task_ar:'جزء واحد من مشروع المبيعات',days:30,starts_at:start,created_by:HER,is_official:false});
const cid=JSON.parse(ch.t)[0].id;
const notes=[['راجعت JOINs وطبقتها على جدول الطلبات'],['نضفت الداتا من التكرارات ووصلت لـ٤٢٠ صف'],['عملت أول مخطط للمبيعات الشهرية'],['كتبت استعلام النمو شهر بشهر'],['راجعت أخطاء الأسبوع وحليت ٣ تمارين']];
const members=[{id:HER,notes:[...notes,'طبقت أول تمرين على الداتا وحفظت الملف.']}];
const otherNotes={[ids[accts[0].email]]:['قرأت عن window functions وجربتها','حليت تمارين التنظيف كلها'],};
for(const a of accts){ const uid=ids[a.email]; if(!uid) continue; members.push({id:uid,notes:otherNotes[uid]||['بدأت المشروع وقرأت أول جزء']}); }
for(const m of members){
  await rest('challenge_members','POST',{challenge_id:cid,user_id:m.id});
  for(let i=0;i<m.notes.length;i++){
    const day=new Date(Date.now()-(m.notes.length-1-i)*86400000).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
    await rest('challenge_checkins','POST',{challenge_id:cid,user_id:m.id,day_on:day,note_ar:m.notes[i]});
  }
}
console.log('challenge', cid, 'members', members.length);
// group with messages
const g=await rest('groups','POST',{name_ar:'شلة تحليل البيانات',about_ar:'بنراجع وبنذاكر مع بعض كل يوم بالليل.',is_official:false,created_by:HER,kind:'track',join_mode:'link',write_mode:'all',rules_ar:['سؤال = رد','مفيش سبام']});
const gid=JSON.parse(g.t)[0].id;
await rest('group_members','POST',{group_id:gid,user_id:HER,role:'owner'});
for(const a of accts){ const uid=ids[a.email]; if(uid) await rest('group_members','POST',{group_id:gid,user_id:uid,role:'member'}); }
const msgs=[[HER,'أنا بدأت أطبق على داتا المبيعات، هشارك الملخص هنا.'],[ids[accts[0].email],'مين عنده فكرة عن أنضف طريقة ننضف بيها الداتا؟'],[HER,'أنا جربت dropna واشتغلت تمام.'],[ids[accts[1].email],'أنا بعمل groupby على الشهر وبعدين بجمع.'],[ids[accts[2].email],'الملف بتاع التمرين موجود عندي لو حد عايزه.']];
for(const [uid,body] of msgs){ if(uid) await rest('group_posts','POST',{group_id:gid,user_id:uid,body}); }
console.log('group', gid, 'msgs', msgs.length);
fs.writeFileSync('/tmp/poster-ids.json', JSON.stringify({cid,gid,ids}));
