import { redirect } from "next/navigation";
import { getDayTask, requireUser } from "@/lib/data";

/** the quiz is no longer per lesson: it moved to the end of the stage */
export default async function DayQuizPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  const { supabase } = await requireUser();
  const task = await getDayTask(supabase, taskId);
  if (!task) redirect("/today");
  redirect(`/app/stage/${task.stage_id}/quiz`);
}
