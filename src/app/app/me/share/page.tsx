import { getActiveEnrollment, getProfile, getStages, getStageProgress, getStreak, getTrackById, requireUser } from "@/lib/data";
import { ShareView } from "./view";

export default async function SharePage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);

  let trackName = "";
  let stageName = "";
  let stagesDone = 0;
  let stagesTotal = 0;
  let streak = 0;
  let dots: boolean[] = [];

  if (enrollment) {
    const track = await getTrackById(supabase, enrollment.track_id);
    const stages = await getStages(supabase, enrollment.track_id);
    const progress = await getStageProgress(supabase, enrollment.id);
    const s = await getStreak(supabase, enrollment.id);
    trackName = track?.name_ar ?? "";
    stagesTotal = stages.length;
    stagesDone = progress.filter((p) => p.status === "done").length;
    stageName = stages.find((st) => progress.find((p) => p.stage_id === st.id)?.status !== "done")?.name_ar ?? stages[0]?.name_ar ?? "";
    streak = s.days;
    dots = s.dots;
  }

  return (
    <ShareView
      name={profile?.name ?? ""}
      trackName={trackName}
      stageName={stageName}
      stagesDone={stagesDone}
      stagesTotal={stagesTotal}
      streak={streak}
      dots={dots}
    />
  );
}
