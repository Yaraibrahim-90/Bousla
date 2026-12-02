import { supabaseServer } from "./supabase/server";

export type FieldRow = { id: string; section: "tech" | "languages"; slug: string; title: string; blurb: string; published: boolean; position: number };
export type StageRow = { id: string; key: string; field_id: string; position: number; name: string; why: string; can_do: string; course_id: string | null };
export type CourseRow = { id: string; section: "tech" | "languages"; title: string; blurb: string; level: string; published: boolean; position: number };

export async function getField(slug: string) {
  const sb = await supabaseServer();
  const { data: f } = await sb.from("fields").select("*").eq("slug", slug).maybeSingle();
  if (!f) return null;
  const { data: st } = await sb.from("stages").select("*").eq("field_id", f.id).order("position");
  return { field: f as FieldRow, stages: (st ?? []) as StageRow[] };
}

// n = رقم المرحلة (بيبدأ من 1) داخل المجال
export async function getStage(slug: string, n: number) {
  if (!Number.isInteger(n) || n < 1) return null;
  const r = await getField(slug);
  const s = r?.stages[n - 1];
  return s ? { id: s.key, name: s.name, why: s.why, can_do: s.can_do, course_id: s.course_id } : null;
}

export async function listFields(section: "tech" | "languages") {
  const sb = await supabaseServer();
  const { data } = await sb.from("fields").select("*").eq("section", section).order("position");
  return (data ?? []) as FieldRow[];
}

/** رابط مرحلة من مفتاحها: بيرجع اسمها واسم المجال ورابط صفحة المصادر */
export async function stageInfo(stageKey: string) {
  const sb = await supabaseServer();
  const { data: st } = await sb.from("stages").select("key,name,field_id").eq("key", stageKey).maybeSingle();
  if (!st) return null;
  const [{ data: f }, { data: all }] = await Promise.all([
    sb.from("fields").select("slug,title").eq("id", st.field_id).maybeSingle(),
    sb.from("stages").select("key,position").eq("field_id", st.field_id).order("position"),
  ]);
  if (!f) return null;
  const no = (all ?? []).findIndex((s) => s.key === stageKey) + 1;
  return { name: st.name as string, fieldTitle: f.title as string, base: `/path/${f.slug}/${no}` };
}

/** كورسات قسم (تقني/لغات) مع عدد المصادر وعدد المسارات اللي بتستخدمها */
export async function listCourses(section: "tech" | "languages") {
  const sb = await supabaseServer();
  const { data: cs } = await sb.from("courses").select("*").eq("section", section).order("position").order("title");
  const courses = (cs ?? []) as CourseRow[];
  if (!courses.length) return [];
  const ids = courses.map((c) => c.id);
  const [{ data: so }, { data: st }] = await Promise.all([
    sb.from("sources").select("course_id,type").in("course_id", ids),
    sb.from("stages").select("course_id,field_id").in("course_id", ids),
  ]);
  return courses.map((c) => {
    const mine = (so ?? []).filter((x) => x.course_id === c.id);
    return { ...c, sources: mine.length, types: [...new Set(mine.map((x) => x.type as string))], roadmaps: new Set((st ?? []).filter((x) => x.course_id === c.id).map((x) => x.field_id)).size };
  }).filter((c) => c.sources > 0);
}
