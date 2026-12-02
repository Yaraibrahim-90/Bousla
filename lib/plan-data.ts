import { supabaseServer } from "./supabase/server";
import { buildPlan, daysForDaily, type PlanSource, type SrcPart } from "./pacing";

export type PlanSettings = { mode: "daily" | "deadline"; minutes_per_day: number | null; target_days: number | null };

export async function loadStageData(stageKey: string) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const uid = user!.id;
  const [{ data: ch }, { data: pl }] = await Promise.all([
    sb.from("stage_choices").select("source_ids").eq("user_id", uid).eq("stage_key", stageKey).maybeSingle(),
    sb.from("stage_plans").select("mode,minutes_per_day,target_days").eq("user_id", uid).eq("stage_key", stageKey).maybeSingle(),
  ]);
  const ids = ch?.source_ids ?? [];
  let sources: PlanSource[] = [];
  if (ids.length) {
    const { data } = await sb.from("sources").select("id,type,title,url,parts").in("id", ids);
    sources = (data ?? []).map((r) => ({ id: r.id, type: r.type, title: r.title, url: r.url, parts: (Array.isArray(r.parts) ? r.parts : []) as SrcPart[] }));
  }
  return { sb, uid, sources, plan: (pl as PlanSettings | null) ?? null };
}

export function daysFor(sources: PlanSource[], plan: PlanSettings) {
  return plan.mode === "deadline" ? plan.target_days ?? 30 : daysForDaily(sources, plan.minutes_per_day ?? 60);
}
export const planFor = (sources: PlanSource[], plan: PlanSettings) => buildPlan(sources, daysFor(sources, plan));
