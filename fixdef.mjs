import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env=fs.readFileSync('.env.local','utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.*)$','m'))?.[1]?.trim();
const su=createClient(get('NEXT_PUBLIC_SUPABASE_URL'),get('NEXT_PUBLIC_SUPABASE_ANON_KEY'));
await su.auth.signInWithPassword({email:'yara.ibr0405@gmail.com',password:fs.readFileSync('.qa-pass','utf8').trim()});
const {data:rows,error}=await su.from('stage_sources').select('id,stage_id,sort,is_default');
if(error){console.log('read err',error.message);process.exit(0);}
const by={};
for(const r of rows||[]){ (by[r.stage_id]=by[r.stage_id]||[]).push(r); }
let fixed=0;
for(const [stageId,list] of Object.entries(by)){
  list.sort((a,b)=>(a.sort??0)-(b.sort??0));
  for(let i=1;i<list.length;i++){
    if(list[i].is_default){
      const {error:e2}=await su.from('stage_sources').update({is_default:false}).eq('id',list[i].id);
      if(e2){console.log('update err',e2.message);process.exit(0);} fixed++;
    }
  }
}
console.log('cleared extra defaults:',fixed);
