"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile, getSourceParts } from "@/lib/data";
import { buildPlan } from "@/lib/plan";

function videoIdFromUrl(url: string): string | null {
  const match = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

/** the real length of a YouTube video, so the split is arithmetic and not a guess */
async function youtubeMinutes(videoId: string): Promise<number | null> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return null;
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=contentDetails&key=${key}`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { items?: { contentDetails?: { duration?: string } }[] };
  const iso = data.items?.[0]?.contentDetails?.duration;
  if (!iso) return null;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return Math.max(1, Math.round(hours * 60 + minutes + seconds / 60));
}

/** «اعمل كورس»: a YouTube link becomes the learner's own course with one source */
export async function importCourseAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = String(formData.get("title_ar") ?? "").trim();
  const link = String(formData.get("url") ?? "").trim();
  const statedMinutes = Math.max(1, Math.round(Number(formData.get("minutes") ?? 0) || 0));
  if (!title || !link) redirect("/app/me/courses?error=1");
  const videoId = videoIdFromUrl(link);
  if (!videoId) redirect("/app/me/courses?error=link");

  /* the learner states the length; the API corrects it when the key can read the video */
  const minutes = (await youtubeMinutes(videoId)) ?? (statedMinutes || null);

  const { data: courseRow, error: courseError } = await supabase
    .from("courses")
    .insert({ title_ar: title, kind: "imported", is_published: false, created_by: user.id })
    .select("id")
    .maybeSingle();
  if (courseError || !courseRow) redirect(`/app/me/courses?error=${encodeURIComponent(courseError?.message ?? "insert")}`);
  const courseId = (courseRow as { id: string }).id;

  const { data: sourceRow, error: sourceError } = await supabase
    .from("sources")
    .insert({
      title_ar: title,
      url: link,
      type: "course",
      lang: "ar",
      total_minutes: minutes,
    })
    .select("id")
    .maybeSingle();
  if (sourceError || !sourceRow) redirect(`/app/me/courses?error=${encodeURIComponent(sourceError?.message ?? "source")}`);

  await supabase.from("course_sources").insert({ course_id: courseId, source_id: (sourceRow as { id: string }).id, sort: 1 });

  revalidatePath("/app/courses");
  revalidatePath("/app/me/courses");
  redirect(`/app/course/${courseId}?imported=1`);
}

/** the course's days from its source parts, split and dated exactly like a stage plan */
async function buildCourseDays(
  supabase: Awaited<ReturnType<typeof createClient>>,
  enrollmentId: string,
  sourceId: string,
  daily: number,
  daysPerWeek: number,
) {
  const stored = await getSourceParts(supabase, sourceId);
  const { data: sourceRow } = await supabase.from("sources").select("total_minutes").eq("id", sourceId).maybeSingle();
  const totalMinutes = (sourceRow?.total_minutes as number | null) ?? 0;
  const parts = stored.length
    ? stored
    : Array.from({ length: Math.max(1, Math.ceil(totalMinutes / daily)) }, (_, index) => {
        const start = index * daily;
        const minutes = Math.min(daily, Math.max(1, totalMinutes - start));
        const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
        return {
          id: null as string | null,
          source_id: sourceId,
          ord: index + 1,
          title: `من ${clock(start)} إلى ${clock(start + minutes)}`,
          minutes,
          video_id: null,
        };
      });
  if (!parts.length) return;

  const plan = buildPlan({ parts, dailyMinutes: daily, daysPerWeek, startDate: new Date() });

  await supabase.from("course_tasks").delete().eq("course_enrollment_id", enrollmentId);
  if (!plan.length) return;
  const rows = plan.map((task) => ({
    course_enrollment_id: enrollmentId,
    source_part_id: task.source_part_id,
    day_index: task.day_index,
    minutes: Math.max(1, task.minutes || daily),
    title_ar: task.title_ar,
    scheduled_for: task.scheduled_for,
    status: "todo" as const,
  }));
  await supabase.from("course_tasks").insert(rows);
}

/** daily minutes + study days for a course, then the days are rebuilt around them */
export async function saveCourseTimeAction(formData: FormData): Promise<void> {
  const courseId = String(formData.get("courseId") ?? "");
  const minutes = Math.max(5, Math.min(240, Number(formData.get("minutes") ?? 30)));
  const days = Math.max(1, Math.min(7, Number(formData.get("days") ?? 5)));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const studyDays = String(formData.get("study_days") ?? "")
    .split(",")
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value >= 0 && value <= 6);

  await supabase
    .from("profiles")
    .update({ daily_minutes: minutes, days_per_week: days, study_days: studyDays.length ? studyDays : null })
    .eq("id", user.id);

  const { data: enrollmentRow } = await supabase
    .from("course_enrollments")
    .select("id, source_id")
    .eq("course_id", courseId)
    .eq("user_id", user.id)
    .maybeSingle();
  const enrollment = enrollmentRow as { id: string; source_id: string | null } | null;
  if (!enrollment) redirect(`/app/course/${courseId}`);

  await supabase.from("course_enrollments").update({ daily_minutes: minutes }).eq("id", enrollment.id);
  if (enrollment.source_id) await buildCourseDays(supabase, enrollment.id, enrollment.source_id, minutes, days);

  revalidatePath(`/app/course/${courseId}`);
  redirect(`/app/course/${courseId}/plan`);
}

/** choosing a source for a course builds the same day plan the stages have */
export async function chooseCourseSourceAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const courseId = String(formData.get("courseId") ?? "");
  const sourceId = String(formData.get("sourceId") ?? "");
  if (!courseId || !sourceId) redirect(`/app/course/${courseId}`);

  const profile = await getProfile(supabase, user.id);
  const daily = Math.max(5, Math.round(profile?.daily_minutes ?? 30));

  const { data: enrollmentRow, error } = await supabase
    .from("course_enrollments")
    .upsert({ user_id: user.id, course_id: courseId, source_id: sourceId, daily_minutes: daily }, { onConflict: "user_id,course_id" })
    .select("id")
    .maybeSingle();
  if (error || !enrollmentRow) redirect(`/app/course/${courseId}?error=1`);
  const enrollmentId = (enrollmentRow as { id: string }).id;

  await buildCourseDays(supabase, enrollmentId, sourceId, daily, profile?.days_per_week ?? 5);

  revalidatePath(`/app/course/${courseId}`);
  /* the same step the stage takes: the time page first, then the plan */
  redirect(`/app/plan/course/${courseId}`);
}

/** the admin publishes a course: a name plus the sources it carries */
export async function adminCreateCourseAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: roleRow } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if ((roleRow as { role?: string } | null)?.role !== "admin") redirect("/app");

  const title = String(formData.get("title_ar") ?? "").trim();
  const summary = String(formData.get("summary_ar") ?? "").trim();
  const level = String(formData.get("level") ?? "").trim();
  const coverLink = String(formData.get("cover_url") ?? "").trim();
  const coverFile = formData.get("cover_file");
  let cover = coverLink;
  if (coverFile instanceof File && coverFile.size > 0) {
    if (coverFile.size > 4 * 1024 * 1024) redirect("/admin/courses?error=cover");
    const ext = (coverFile.name.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const objectPath = `${user.id}/covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("proofs").upload(objectPath, coverFile, {
      contentType: coverFile.type || "image/png",
      upsert: false,
    });
    if (uploadError) redirect(`/admin/courses?error=${encodeURIComponent(uploadError.message)}`);
    cover = `proofs:${objectPath}`;
  }
  if (!title) redirect("/admin/courses?error=title");

  const base: Record<string, unknown> = {
    title_ar: title,
    summary_ar: summary || null,
    level: level || null,
    kind: "official",
    is_published: true,
    created_by: user.id,
  };
  /* the cover column arrives with v13b; the insert still works before it does */
  let { data: courseRow, error } = await supabase
    .from("courses")
    .insert(cover ? { ...base, cover_url: cover } : base)
    .select("id")
    .maybeSingle();
  if (error && cover) {
    ({ data: courseRow, error } = await supabase.from("courses").insert(base).select("id").maybeSingle());
  }
  if (error || !courseRow) redirect(`/admin/courses?error=${encodeURIComponent(error?.message ?? "insert")}`);

  const courseId = (courseRow as { id: string }).id;
  const sourceIds = formData.getAll("source_ids").map((value) => String(value)).filter(Boolean);
  if (sourceIds.length) {
    await supabase
      .from("course_sources")
      .insert(sourceIds.map((sourceId, index) => ({ course_id: courseId, source_id: sourceId, sort: index + 1 })));
  }

  revalidatePath("/admin/courses");
  revalidatePath("/app/courses");
  redirect("/admin/courses?created=1");
}

/** attach one more source to an existing course */
export async function adminAttachCourseSourceAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: roleRow } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if ((roleRow as { role?: string } | null)?.role !== "admin") redirect("/app");

  const courseId = String(formData.get("courseId") ?? "");
  const sourceId = String(formData.get("source_id") ?? "");
  if (courseId && sourceId) {
    await supabase.from("course_sources").upsert({ course_id: courseId, source_id: sourceId, sort: 99 }, { onConflict: "course_id,source_id" });
  }
  revalidatePath("/admin/courses");
  redirect("/admin/courses?attached=1");
}

/** the course questions, one set per course, saved as they are read */
export async function adminSaveCourseQuestionsAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: roleRow } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if ((roleRow as { role?: string } | null)?.role !== "admin") redirect("/app");

  const courseId = String(formData.get("courseId") ?? "");
  const questions: { q: string; options: string[]; correct: number }[] = [];
  for (let i = 1; i <= 5; i++) {
    const prompt = String(formData.get(`q${i}_prompt`) ?? "").trim();
    if (!prompt) continue;
    const options = [1, 2, 3, 4]
      .map((j) => String(formData.get(`q${i}_opt${j}`) ?? "").trim())
      .filter(Boolean);
    if (options.length < 2) continue;
    const correct = Math.min(options.length - 1, Math.max(0, Number(formData.get(`q${i}_correct`) ?? 0) || 0));
    questions.push({ q: prompt, options, correct });
  }

  const { error } = await supabase.from("courses").update({ questions }).eq("id", courseId);
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/app/course/${courseId}`);
  redirect(`/admin/courses/${courseId}${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

/** marking one course day done, and moving on */
export async function completeCourseDayAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const courseId = String(formData.get("courseId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  if (!courseId || !taskId) redirect(`/app/course/${courseId}/plan`);

  const { data: enrollmentRow } = await supabase
    .from("course_enrollments")
    .select("id")
    .eq("course_id", courseId)
    .eq("user_id", user.id)
    .maybeSingle();
  const enrollmentId = (enrollmentRow as { id?: string } | null)?.id;
  if (!enrollmentId) redirect(`/app/course/${courseId}`);

  await supabase
    .from("course_tasks")
    .update({ status: "done", done_at: new Date().toISOString() })
    .eq("id", taskId)
    .eq("course_enrollment_id", enrollmentId);

  const [{ data: rows }, { data: currentRow }] = await Promise.all([
    supabase
      .from("course_tasks")
      .select("id, day_index, status")
      .eq("course_enrollment_id", enrollmentId)
      .order("day_index", { ascending: true }),
    supabase.from("course_tasks").select("day_index").eq("id", taskId).maybeSingle(),
  ]);
  const currentIndex = (currentRow as { day_index?: number } | null)?.day_index ?? 0;
  /* the day after the one just finished, not the first gap in the plan */
  const next = ((rows ?? []) as unknown as { id: string; day_index: number; status: string }[]).find(
    (row) => row.day_index > currentIndex,
  );

  revalidatePath(`/app/course/${courseId}`);
  redirect(next ? `/app/course/${courseId}/day/${next.id}` : `/app/course/${courseId}?finished=1`);
}
