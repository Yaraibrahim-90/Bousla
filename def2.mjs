import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env=fs.readFileSync('.env.local','utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.*)$','m'))?.[1]?.trim();
const su=createClient(get('NEXT_PUBLIC_SUPABASE_URL'),get('NEXT_PUBLIC_SUPABASE_ANON_KEY'));
await su.auth.signInWithPassword({email:'yara.ibr0405@gmail.com',password:fs.readFileSync('.qa-pass','utf8').trim()});
const {data:rows}=await su.from('stage_sources').select('id,stage_id,sort,is_default');
const total=rows.length, defTrue=rows.filter(r=>r.is_default).length;
console.log('BEFORE: rows',total,'defaults',defTrue,'stages',new Set(rows.map(r=>r.stage_id)).size);
const by={};
for(const r of rows) (by[r.stage_id]=by[r.stage_id]||[]).push(r);
let restored=0;
for(const [stage,list] of Object.entries(by)){
  list.sort((a,b)=>(a.sort??0)-(b.sort??0));
  for(let i=1;i<list.length;i++){
    if(!list[i].is_default){
      const {error}=await su.from('stage_sources').update({is_default:true}).eq('id',list[i].id);
      if(error){console.log('ERR',error.message);process.exit(0);} restored++;
    }
  }
}
const {data:after}=await su.from('stage_sources').select('id,is_default');
console.log('restored',restored);
console.log('AFTER: rows',after.length,'defaults',after.filter(r=>r.is_default).length);
