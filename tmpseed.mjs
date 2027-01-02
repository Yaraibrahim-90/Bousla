// temporary, marked, self-deleting rows so the language screens can be photographed.
// every row carries the __tmp-shot- marker; field + track are unpublished so nothing
// temporary can ever show on a real page even if cleanup fails.
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const sb = createClient(g("NEXT_PUBLIC_SUPABASE_URL"), g("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const { data: auth, error: ae } = await sb.auth.signInWithPassword({ email:"yara.ibr0405@gmail.com", password: fs.readFileSync(".qa-pass","utf8").trim() });
if (ae) throw ae;
const M = "__tmp-shot-";
const ids = { fields: [], tracks: [], stages: [], sources: [], parts: [] };

const field = await sb.from("fields").insert({ slug: M+"languages", name_ar: M+"لغات", icon: "languages", sort: 99, is_published: false }).select("id").single();
if (field.error) throw field.error; ids.fields.push(field.data.id);

const track = await sb.from("tracks").insert({ field_id: field.data.id, slug: M+"german", name_ar: M+"ألماني", summary_ar: M+"ملخص", is_published: false, sort: 99 }).select("id").single();
if (track.error) throw track.error; ids.tracks.push(track.data.id);

const lang = await sb.from("languages").insert({ track_id: track.data.id, code: "DE", direction: "ltr", sort: 99 }).select("id").single();
if (lang.error) throw lang.error;

const levels = await sb.from("language_levels").insert(
  ["A1","A2","B1","B2","C1","C2"].map((code, i) => ({ language_id: lang.data.id, code, title_ar: `${M}${code}`, minutes: 1080, sort: i + 1 }))
).select("id, code");
if (levels.error) throw levels.error;
const a1 = levels.data.find(l => l.code === "A1");

const stageRows = ["الأساسيات", "الحياة اليومية", "الشغل والدراسة", "مشروع المستوى"].map((name, i) => ({
  track_id: track.data.id, ord: i + 1, name_ar: `${M}${name}`, why_ar: M, outcome_ar: `${M}تقول اسمك · ${M}الأرقام`,
  project_brief_ar: `${M}سجّل دقيقة كلام`, project_criteria: [`${M}معيار ١`, `${M}معيار ٢`], est_minutes: 240,
}));
const stages = await sb.from("stages").insert(stageRows).select("id, ord");
if (stages.error) throw stages.error;
ids.stages = stages.data.map(s => s.id);

const ls = await sb.from("level_stages").insert(stages.data.map(s => ({ level_id: a1.id, stage_id: s.id, ord: s.ord })));
if (ls.error) throw ls.error;

const srcs = await sb.from("sources").insert([
  { title_ar: `${M}بلاي ليست A1`, type: "video_playlist", lang: "en", level: "A1", provider: M, total_minutes: 222, is_free: true },
  { title_ar: `${M}كتاب A1`, type: "book", lang: "en", level: "A1", provider: M, total_minutes: 0, is_free: true },
]).select("id, type");
if (srcs.error) throw srcs.error;
ids.sources = srcs.data.map(s => s.id);
const video = srcs.data.find(s => s.type === "video_playlist");

const parts = await sb.from("source_parts").insert([1,2,3].map(ord => ({ source_id: video.id, ord, title: `${M}جزء ${ord}`, minutes: 20 }))).select("id, ord");
if (parts.error) throw parts.error;
ids.parts = parts.data.map(p => p.id);

const ss = await sb.from("stage_sources").insert([
  { stage_id: stages.data[0].id, source_id: video.id, is_default: true, sort: 1 },
  { stage_id: stages.data[0].id, source_id: srcs.data.find(s => s.type === "book").id, is_default: false, sort: 2 },
]);
if (ss.error) throw ss.error;

const quiz = await sb.from("quiz_questions").insert({ stage_id: stages.data[0].id, part_id: parts.data[0].id, question_ar: `${M}إزاي تقول اسمك؟`, options: [`${M}أ`, `${M}ب`, `${M}ج`, `${M}د`], correct_index: 1, sort: 1 });
if (quiz.error) throw quiz.error;

const words = await sb.from("stage_words").insert([
  { stage_id: stages.data[0].id, part_id: parts.data[0].id, word_foreign: "ich", meaning_ar: `${M}أنا`, source_kind: "video", sort: 1 },
  { stage_id: stages.data[0].id, part_id: parts.data[0].id, word_foreign: "du", meaning_ar: `${M}أنت`, source_kind: "book", sort: 2 },
  { stage_id: stages.data[0].id, part_id: parts.data[1].id, word_foreign: "eins", meaning_ar: `${M}واحد`, source_kind: "video", sort: 3 },
]);
if (words.error) throw words.error;

const state = { ...ids, language: lang.data.id, levels: levels.data.map(l => l.id), a1: a1.id, trackSlug: M+"german", marker: M };
fs.writeFileSync("/workspace/shots/tmp-seed.json", JSON.stringify(state, null, 2));
console.log(JSON.stringify({ fields: ids.fields.length, tracks: ids.tracks.length, stages: ids.stages.length, sources: ids.sources.length, parts: ids.parts.length, levels: levels.data.length, language: 1, stage_sources: 2, quiz: 1, words: 3 }));
