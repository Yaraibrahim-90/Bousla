import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
const env = fs.readFileSync('.env.local','utf8');
const sb = createClient(env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)[1].trim(), env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/)[1].trim());
await sb.auth.signInWithPassword({ email:'yara.ibr0405@gmail.com', password: fs.readFileSync('.qa-pass','utf8').trim() });
for (const t of ['words','vocabulary','vocab','vocab_words','word_reviews','saved_words','flashcards','reviews']) {
  const { data, error } = await sb.from(t).select('*').limit(1);
  console.log(t, error ? 'ERR' : 'ok rows='+data.length+' cols='+(data[0]?Object.keys(data[0]).join(','):''));
}
