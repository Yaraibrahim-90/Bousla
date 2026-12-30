import { redirect } from "next/navigation";

export default async function PlanReadyPage({ params }: { params: Promise<{ stageId: string }> }) {
  const { stageId } = await params;
  redirect(`/app/plan/${stageId}`);
}
