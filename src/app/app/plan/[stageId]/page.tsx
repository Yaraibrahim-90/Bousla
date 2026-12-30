import { PlanScreen } from "@/components/PlanScreen";

export default async function AppPlanPage({ params }: { params: Promise<{ stageId: string }> }) {
  const { stageId } = await params;
  return <PlanScreen stageId={stageId} backHref={`/app/stage/${stageId}`} />;
}
