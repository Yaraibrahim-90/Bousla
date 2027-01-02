import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env=fs.readFileSync('.env.local','utf8');
const get=k=>env.match(new RegExp('^'+k+'=(.*)$','m'))?.[1]?.trim();
const su=createClient(get('NEXT_PUBLIC_SUPABASE_URL'),get('NEXT_PUBLIC_SUPABASE_ANON_KEY'));
await su.auth.signInWithPassword({email:'yara.ibr0405@gmail.com',password:fs.readFileSync('.qa-pass','utf8').trim()});
const {data}=await su.from('tracks').select('*').limit(1);
console.log('tracks:', Object.keys(data?.[0]||{}).join(','));
