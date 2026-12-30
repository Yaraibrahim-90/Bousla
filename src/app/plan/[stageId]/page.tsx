import { notFound } from "next/navigation";
import { TimePlan } from "@/components/TimePlan";
import {
  getActiveEnrollment,
  getProfile,
  getSourceParts,
  getStageById,
  getStageSources,
  getStageProgress,
  getTrackById,
  requireUser,
} from "@/lib/data";

export default async function PlanPage({ params }: { params: Promise<{ stageId: string }> }) {
  const { stageId } = await params;
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, stageId);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);
  const progress = enrollment ? await getStageProgress(supabase, enrollment.id) : [];
  const stageProgress = progress.find((row) => row.stage_id === stage.id);
  const sources = await getStageSources(supabase, stage.id);
  const chosen =
    sources.find((row) => row.source_id === stageProgress?.chosen_source_id) ??
    sources.find((row) => row.is_default) ??
    sources[0] ??
    null;
  const parts = chosen ? await getSourceParts(supabase, chosen.source_id) : [];

  return (
    <TimePlan
      stageId={stage.id}
      stageOrd={stage.ord}
      stageName={stage.name_ar}
      trackName={track?.name_ar ?? ""}
      sourceTitle={chosen?.source?.title_ar ?? null}
      stageMinutes={chosen?.source?.total_minutes ?? stage.est_minutes ?? 0}
      initialMinutes={profile?.daily_minutes ?? 30}
      initialDays={profile?.days_per_week ?? 5}
      parts={parts.map((part) => ({
        id: part.id,
        ord: part.ord,
        title: part.title,
        minutes: part.minutes,
      }))}
    />
  );
}
