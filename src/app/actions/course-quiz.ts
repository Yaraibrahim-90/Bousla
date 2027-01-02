"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type CourseQuestion = { q: string; options: string[]; correct: number };

/** checks one answer without shipping the whole key to the browser */
export async function checkCourseAnswerAction(
  courseId: string,
  index: number,
  optionIndex: number,
): Promise<{ correct: boolean; correctIndex: number } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("courses").select("questions").eq("id", courseId).maybeSingle();
  const questions = (((data as { questions?: unknown } | null)?.questions ?? []) as CourseQuestion[]) ?? [];
  const question = questions[index];
  if (!question) return null;
  return { correct: question.correct === optionIndex, correctIndex: question.correct };
}

/** the course project: one submission per learner per course */
export async function submitCourseProjectAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const courseId = String(formData.get("courseId") ?? "");
  const url = String(formData.get("url") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  if (!courseId || !url) redirect(`/app/course/${courseId}/project?error=1`);

  const { error } = await supabase
    .from("course_enrollments")
    .update({
      project_url: url,
      project_note: note || null,
      project_status: "pending",
      project_submitted_at: new Date().toISOString(),
    })
    .eq("course_id", courseId)
    .eq("user_id", user.id);

  revalidatePath(`/app/course/${courseId}`);
  redirect(`/app/course/${courseId}/project${error ? "?error=1" : "?sent=1"}`);
}
