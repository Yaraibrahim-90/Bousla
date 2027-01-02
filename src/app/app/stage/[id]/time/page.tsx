import PlanPage from "@/app/plan/[stageId]/page";

/* «جهّز وقتك» lives inside the app shell: render the plan setup screen here instead of
   redirecting to /plan/[stageId], which sits outside the shell. */
export default async function StageTimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return PlanPage({ params: Promise.resolve({ stageId: id }) });
}
