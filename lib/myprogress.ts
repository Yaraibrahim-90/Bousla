import { supabaseServer } from "./supabase/server";
import { buildPlan, daysForDaily, type PlanSource, type SrcPart } from "./pacing";

export type MyPath = { stageKey: string; fieldSlug: string; fieldTitle: string; stageNo: number; stageName: string; totalDays: number; doneDays: number; nextDay: number | null; href: string; status: "picking" | "tuning" | "going" | "finished"; lastAt: string };

/** كل مراحل المستخدم اللي بدأها، مرتبة بآخر نشاط. الأرقام من قاعدة البيانات مباشرة. */
export async function myPaths() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const uid = user!.id;
  const [{ data: ch }, { data: pl }, { data: pr }] = await Promise.all([
    sb.from("stage_choices").select("stage_key,source_ids,updated_at").eq("user_id", uid),
    sb.from("stage_plans").select("stage_key,mode,minutes_per_day,target_days,updated_at").eq("user_id", uid),
    sb.from("progress").select("item_key,done_at").eq("user_id", uid),
  ]);
  const keys = [...new Set((ch ?? []).filter((c) => c.source_ids?.length).map((c) => c.stage_key))];
  const progress = pr ?? [];
  if (!keys.length) return { paths: [] as MyPath[], progress, studiedMinutes: 0 };
  const { data: stages } = await sb.from("stages").select("key,name,position,field_id").in("key", keys);
  const fieldIds = [...new Set((stages ?? []).map((s) => s.field_id))];
  const [{ data: fields }, { data: allStages }] = await Promise.all([
    sb.from("fields").select("id,slug,title").in("id", fieldIds),
    sb.from("stages").select("field_id,position,key").in("field_id", fieldIds).order("position"),
  ]);
  const ids = [...new Set((ch ?? []).flatMap((c) => c.source_ids ?? []))];
  const { data: srcRows } = ids.length ? await sb.from("sources").select("id,type,title,url,parts").in("id", ids) : { data: [] };
  const paths: MyPath[] = [];
  let studiedMinutes = 0;
  for (const st of stages ?? []) {
    const f = (fields ?? []).find((x) => x.id === st.field_id);
    if (!f) continue;
    const stageNo = (allStages ?? []).filter((s) => s.field_id === st.field_id).findIndex((s) => s.key === st.key) + 1;
    const c = (ch ?? []).find((x) => x.stage_key === st.key)!;
    const p = (pl ?? []).find((x) => x.stage_key === st.key);
    const base = `/path/${f.slug}/${stageNo}`;
    const lastAt = [c.updated_at, p?.updated_at, ...progress.filter((r) => r.item_key.startsWith(`${st.key}:`)).map((r) => r.done_at)].filter(Boolean).sort().pop() as string;
    if (!p) { paths.push({ stageKey: st.key, fieldSlug: f.slug, fieldTitle: f.title, stageNo, stageName: st.name, totalDays: 0, doneDays: 0, nextDay: null, href: `${base}/tune`, status: "tuning", lastAt }); continue; }
    const sources: PlanSource[] = (c.source_ids ?? []).map((id: string) => (srcRows ?? []).find((r) => r.id === id)).filter(Boolean).map((r: any) => ({ id: r.id, type: r.type, title: r.title, url: r.url, parts: (Array.isArray(r.parts) ? r.parts : []) as SrcPart[] }));
    const n = p.mode === "deadline" ? p.target_days ?? 30 : daysForDaily(sources, p.minutes_per_day ?? 60);
    const days = buildPlan(sources, n);
    const done = new Set(progress.filter((r) => r.item_key.startsWith(`${st.key}:d`)).map((r) => r.item_key));
    const isDone = (d: (typeof days)[number]) => d.tasks.length > 0 && d.tasks.every((t) => done.has(`${st.key}:${t.key}`));
    const doneDays = days.filter(isDone).length;
    for (const d of days) for (const t of d.tasks) if (done.has(`${st.key}:${t.key}`)) studiedMinutes += t.minutes;
    const next = days.find((d) => !isDone(d) && d.tasks.length > 0)?.n ?? null;
    paths.push({ stageKey: st.key, fieldSlug: f.slug, fieldTitle: f.title, stageNo, stageName: st.name, totalDays: days.length, doneDays, nextDay: next, href: next ? `${base}/day/${next}` : `${base}/plan`, status: next ? "going" : "finished", lastAt });
  }
  paths.sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  return { paths, progress, studiedMinutes };
}

/** عدد الأيام المتتالية (لحد النهاردة بتوقيت القاهرة) اللي فيها إنجاز */
export function streak(doneAts: string[]) {
  const day = (d: Date) => new Date(d.getTime() + 2 * 3600e3).toISOString().slice(0, 10);
  const set = new Set(doneAts.map((x) => day(new Date(x))));
  let n = 0;
  const cur = new Date();
  if (!set.has(day(cur))) cur.setTime(cur.getTime() - 86400e3);
  while (set.has(day(cur))) { n++; cur.setTime(cur.getTime() - 86400e3); }
  return n;
}

/** يوم بتوقيت القاهرة بصيغة YYYY-MM-DD */
export const cairoDay = (d: Date) => new Date(d.getTime() + 2 * 3600e3).toISOString().slice(0, 10);

/** أطول سلسلة أيام ورا بعض في التاريخ كله */
export function bestStreak(doneAts: string[]) {
  const days = [...new Set(doneAts.map((x) => cairoDay(new Date(x))))].sort();
  let best = 0, cur = 0, prev = 0;
  for (const d of days) {
    const t = Date.parse(d + "T00:00:00Z");
    cur = prev && t - prev === 86400e3 ? cur + 1 : 1;
    prev = t; best = Math.max(best, cur);
  }
  return best;
}
