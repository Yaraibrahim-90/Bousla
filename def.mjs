import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env=fs.readFileSync('.env.local','utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.*)$','m'))?.[1]?.trim();
const su=createClient(get('NEXT_PUBLIC_SUPABASE_URL'),get('NEXT_PUBLIC_SUPABASE_ANON_KEY'));
await su.auth.signInWithPassword({email:'yara.ibr0405@gmail.com',password:fs.readFileSync('.qa-pass','utf8').trim()});
const {data}=await su.from('stage_sources').select('stage_id,source_id,is_default,sort').eq('stage_id','03b88973-7e45-431d-a664-015196451e1e');
console.log(JSON.stringify(data));
const {data:all}=await su.from('stage_sources').select('stage_id,is_default');
const by={}; for(const r of all||[]){by[r.stage_id]=(by[r.stage_id]||0)+(r.is_default?1:0);}
console.log('stages with >1 default:', Object.entries(by).filter(([k,v])=>v>1).length, 'of', Object.keys(by).length);
