import { redirect } from "next/navigation";
import { PlanScreen } from "@/components/PlanScreen";
import { getActiveEnrollment, getStages, getStageProgress, requireUser } from "@/lib/data";

export default async function MePlanPage() {
  const { supabase, user } = await requireUser();
  const enrollment = await getActiveEnrollment(supabase, user.id);
  if (!enrollment) redirect("/onboarding/field");
  const [stages, progress] = await Promise.all([
    getStages(supabase, enrollment.track_id),
    getStageProgress(supabase, enrollment.id),
  ]);
  const current =
    stages.find((stage) => progress.find((p) => p.stage_id === stage.id)?.status !== "done") ??
    stages[0] ??
    null;
  if (!current) redirect("/app/me");
  return <PlanScreen stageId={current.id} backHref="/app/me" backLabel="رجوع لمساري" showTabs />;
}
