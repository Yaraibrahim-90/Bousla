import { notFound } from "next/navigation";
import { PlanEdit } from "@/components/PlanEdit";
import { saveTimeAction } from "@/app/actions/study";
import { getActiveEnrollment, getProfile, getSourceParts, getStageById, getStageProgress, getStageSources, getStageTasks, requireUser } from "@/lib/data";
import { ar } from "@/lib/format";

/* «عدّل الخطة» — the small screen behind the button on the plan and on the plan card in مساري */
export default async function PlanEditPage({ params }: { params: Promise<{ stageId: string }> }) {
  const { stageId } = await params;
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, stageId);
  if (!stage) notFound();

  const [profile, sources, enrollment] = await Promise.all([
    getProfile(supabase, user.id),
    getStageSources(supabase, stage.id),
    getActiveEnrollment(supabase, user.id),
  ]);
  const progress = enrollment ? await getStageProgress(supabase, enrollment.id) : [];
  const stageProgress = progress.find((row) => row.stage_id === stage.id) ?? null;
  const chosen =
    sources.find((row) => row.source_id === stageProgress?.chosen_source_id) ??
    sources.find((row) => row.is_default) ??
    sources[0] ??
    null;
  const [parts, tasks] = await Promise.all([
    chosen ? getSourceParts(supabase, chosen.source_id) : Promise.resolve([]),
    enrollment ? getStageTasks(supabase, enrollment.id, stage.id) : Promise.resolve([]),
  ]);

  const totalMinutes = parts.length
    ? parts.reduce((sum, part) => sum + (part.minutes ?? 0), 0)
    : chosen?.source?.total_minutes ?? stage.est_minutes ?? 0;
  const doneTasks = tasks.filter((task) => task.status === "done");
  const doneDays = new Set(doneTasks.map((task) => task.scheduled_for).filter(Boolean)).size;

  return (
    <PlanEdit
      stageId={stage.id}
      stageLabel={`المرحلة ${ar(stage.ord)} · ${stage.name_ar}`}
      backHref={`/app/plan/${stage.id}`}
      currentMinutes={profile?.daily_minutes ?? 30}
      daysPerWeek={profile?.days_per_week ?? 5}
      totalMinutes={totalMinutes}
      doneDays={doneDays}
      doneMinutes={doneTasks.reduce((sum, task) => sum + (task.minutes ?? 0), 0)}
      action={saveTimeAction}
    />
  );
}
