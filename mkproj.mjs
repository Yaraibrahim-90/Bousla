import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env=fs.readFileSync('.env.local','utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.*)$','m'))?.[1]?.trim();
const su=createClient(get('NEXT_PUBLIC_SUPABASE_URL'),get('NEXT_PUBLIC_SUPABASE_ANON_KEY'));
const {data:auth}=await su.auth.signInWithPassword({email:'yara.ibr0405@gmail.com',password:fs.readFileSync('.qa-pass','utf8').trim()});
const uid=auth.user.id;
const {data,error}=await su.from('projects').insert({
  user_id: uid,
  stage_id: '03b88973-7e45-431d-a664-015196451e1e',
  file_url: 'https://docs.google.com/spreadsheets/d/1QAexample-preview-sheet',
  note: 'شيت فيه تنظيف بيانات المبيعات + Pivot Table',
  status: 'pending'
}).select('id').single();
console.log(error? 'ERR '+error.message : 'inserted '+data.id);
if(data) fs.writeFileSync('.tmp-project-id', data.id);
