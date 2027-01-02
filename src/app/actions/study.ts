"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  getProfile,
  getQuizQuestions,
  getSourceParts,
  getStageById,
  getStageSources,
  getStageTasks,
  getStages,
} from "@/lib/data";
import { buildPlan } from "@/lib/plan";
import type { ProfileRow } from "@/lib/types";

export type ActionResult = { error?: string; ok?: boolean };

const MAX_UPLOAD = 8 * 1024 * 1024;

async function uploadProof(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: File,
  prefix: string,
) {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_UPLOAD) throw new Error("الملف أكبر من ٨ ميجا، اضغطه وجرب تاني.");
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const path = `${userId}/${prefix}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("proofs").upload(path, file, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });
  if (error) throw new Error(`مشكلة في رفع الملف: ${error.message}`);
  return path;
}

async function generateTasksForStage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  enrollmentId: string,
  stageId: string,
  sourceId: string,
  profile: ProfileRow | null,
) {
  const stored = await getSourceParts(supabase, sourceId);
  const { data: sourceRow } = await supabase
    .from("sources")
    .select("id, total_minutes")
    .eq("id", sourceId)
    .maybeSingle();
  const totalMinutes = (sourceRow?.total_minutes as number | null) ?? 0;
  const daily = Math.max(5, Math.round(profile?.daily_minutes ?? 30));

  // a source with no parts is still plannable: slice its real duration by the student's day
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
  if (!parts.length || (!stored.length && totalMinutes <= 0)) return;

  const existing = await getStageTasks(supabase, enrollmentId, stageId);
  const done = existing.filter((t) => t.status === "done");
  const firstDayIndex = done.length ? Math.max(...done.map((t) => t.day_index)) + 1 : 1;

  await supabase
    .from("day_tasks")
    .delete()
    .eq("enrollment_id", enrollmentId)
    .eq("stage_id", stageId)
    .eq("status", "todo");

  const doneMinutes = done.reduce((sum, task) => sum + (task.minutes ?? 0), 0);
  /* a day she already used stays used: the recut starts on the next free date */
  const todayIso = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const lastDoneDate = done
    .map((task) => task.scheduled_for)
    .filter((key): key is string => Boolean(key))
    .sort()
    .slice(-1)[0];
  let startDate = new Date();
  if (lastDoneDate && lastDoneDate >= todayIso) {
    startDate = new Date(`${lastDoneDate}T00:00:00`);
    startDate.setDate(startDate.getDate() + 1);
  }
  const plan = buildPlan({
    parts,
    dailyMinutes: profile?.daily_minutes ?? 30,
    daysPerWeek: profile?.days_per_week ?? 5,
    startDate,
    firstDayIndex,
    startOffsetMinutes: doneMinutes,
  });

  if (!plan.length) return;

  const { error } = await supabase.from("day_tasks").insert(
    plan.map((task) => ({
      enrollment_id: enrollmentId,
      stage_id: stageId,
      source_part_id: task.source_part_id,
      day_index: task.day_index,
      scheduled_for: task.scheduled_for,
      title_ar: task.title_ar,
      minutes: task.minutes,
    })),
  );
  if (error) throw new Error(`مشكلة في بناء الخطة: ${error.message}`);
}

/** onboarding: enroll the student in a track, open stage 1, plan its first source */
export async function startTrackAction(formData: FormData): Promise<void> {
  const trackId = String(formData.get("trackId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const stages = await getStages(supabase, trackId);
  if (!stages.length) redirect("/onboarding/field?error=empty");

  const profile = await getProfile(supabase, user.id);

  const { data: existing } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", user.id)
    .eq("track_id", trackId)
    .maybeSingle();

  let enrollmentId = (existing as { id: string } | null)?.id ?? null;

  if (!enrollmentId) {
    const { data, error } = await supabase
      .from("enrollments")
      .insert({ user_id: user.id, track_id: trackId, current_stage_id: stages[0].id })
      .select("id")
      .single();
    if (error || !data) redirect(`/onboarding/field?error=${encodeURIComponent(error?.message ?? "enroll")}`);
    enrollmentId = (data as { id: string }).id;

    await supabase.from("stage_progress").insert(
      stages.map((stage, index) => ({
        enrollment_id: enrollmentId,
        stage_id: stage.id,
        status: index === 0 ? "open" : "locked",
        started_at: index === 0 ? new Date().toISOString() : null,
      })),
    );
  }

  // plan stage 1 with its default source if it has one
  const firstStage = stages[0];
  const sources = await getStageSources(supabase, firstStage.id);
  const chosen = sources.find((s) => s.is_default) ?? sources[0];
  if (chosen) {
    await supabase
      .from("stage_progress")
      .update({ chosen_source_id: chosen.source_id })
      .eq("enrollment_id", enrollmentId)
      .eq("stage_id", firstStage.id);
    await generateTasksForStage(supabase, enrollmentId, firstStage.id, chosen.source_id, profile);
  }

  if (profile && !profile.field_id) {
    const { data: track } = await supabase.from("tracks").select("field_id").eq("id", trackId).maybeSingle();
    const fieldId = (track as { field_id: string } | null)?.field_id;
    if (fieldId) await supabase.from("profiles").update({ field_id: fieldId }).eq("id", user.id);
  }

  revalidatePath("/app");
  redirect(`/app/stage/${firstStage.id}/sources`);
}

/** pick a source for a stage, then rebuild that stage's plan */
export async function chooseSourceAction(formData: FormData): Promise<void> {
  const stageId = String(formData.get("stageId") ?? "");
  const sourceId = String(formData.get("sourceId") ?? "");
  const needsConfirm = formData.get("requireConfirm") === "1";
  if (needsConfirm && formData.get("confirm") !== "on") {
    redirect(`/app/stage/${stageId}/change-source?error=confirm`);
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: progress } = await supabase
    .from("stage_progress")
    .select("id, enrollment_id, status")
    .eq("stage_id", stageId)
    .maybeSingle();

  const row = progress as { id: string; enrollment_id: string; status: string } | null;
  if (!row) redirect(`/app/stage/${stageId}/sources?error=1`);

  await supabase.from("stage_progress").update({ chosen_source_id: sourceId }).eq("id", row.id);

  const profile = await getProfile(supabase, user.id);
  await generateTasksForStage(supabase, row.enrollment_id, stageId, sourceId, profile);

  revalidatePath(`/app/stage/${stageId}`);
  redirect(`/app/plan/${stageId}`);
}

/** daily minutes + days per week, saved on the profile, then replan the stage */
export async function saveTimeAction(formData: FormData): Promise<void> {
  const stageId = String(formData.get("stageId") ?? "");
  const minutes = Math.max(5, Math.min(240, Number(formData.get("minutes") ?? 30)));
  const days = Math.max(1, Math.min(7, Number(formData.get("days") ?? 5)));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  /* the weekdays she keeps on, so the same ones come back next time she opens «جهز وقتك» */
  const studyDays = String(formData.get("study_days") ?? "")
    .split(",")
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value >= 0 && value <= 6);
  await supabase
    .from("profiles")
    .update({
      daily_minutes: minutes,
      days_per_week: days,
      study_days: studyDays.length ? studyDays : null,
    })
    .eq("id", user.id);

  const profile = await getProfile(supabase, user.id);
  const { data: progress } = await supabase
    .from("stage_progress")
    .select("id, enrollment_id, chosen_source_id")
    .eq("stage_id", stageId)
    .maybeSingle();

  const row = progress as { id: string; enrollment_id: string; chosen_source_id: string | null } | null;
  if (row?.chosen_source_id) {
    await generateTasksForStage(supabase, row.enrollment_id, stageId, row.chosen_source_id, profile);
  }

  revalidatePath("/app");
  redirect(`/app/plan/${stageId}`);
}

/** check one answer without shipping the whole answer key to the browser */
export async function checkAnswerAction(
  questionId: string,
  optionIndex: number,
): Promise<{ correct: boolean; correctIndex: number } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("quiz_questions")
    .select("correct_index")
    .eq("id", questionId)
    .maybeSingle();
  const row = data as { correct_index: number } | null;
  if (!row) return null;
  return { correct: row.correct_index === optionIndex, correctIndex: row.correct_index };
}

/** finish a day task: score the quiz, store the proof, mark it done */
export async function completeTaskAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const taskId = String(formData.get("taskId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: taskRow } = await supabase.from("day_tasks").select("*").eq("id", taskId).maybeSingle();
  const task = taskRow as
    | { id: string; enrollment_id: string; stage_id: string; status: string }
    | null;
  if (!task) return { error: "الدرس مش موجود." };
  if (task.status === "done") redirect("/app");

  /* the stage quiz is its own screen now: finishing a part only records the part */
  const score: number | null = null;

  let proofPath: string | null = null;
  const file = formData.get("proof");
  try {
    if (file instanceof File && file.size > 0) {
      proofPath = await uploadProof(supabase, user.id, file, `task-${taskId}`);
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "مشكلة في رفع الملف." };
  }

  const { error: resultError } = await supabase.from("task_results").insert({
    day_task_id: task.id,
    user_id: user.id,
    quiz_score: score,
    proof_url: proofPath,
  });
  if (resultError) return { error: `مشكلة في حفظ النتيجة: ${resultError.message}` };

  await supabase
    .from("day_tasks")
    .update({ status: "done", done_at: new Date().toISOString() })
    .eq("id", task.id);

  const { data: progress } = await supabase
    .from("stage_progress")
    .select("id, status, started_at")
    .eq("enrollment_id", task.enrollment_id)
    .eq("stage_id", task.stage_id)
    .maybeSingle();
  const progressRow = progress as { id: string; status: string; started_at: string | null } | null;
  if (progressRow && progressRow.status === "open") {
    await supabase
      .from("stage_progress")
      .update({ status: "in_progress", started_at: progressRow.started_at ?? new Date().toISOString() })
      .eq("id", progressRow.id);
  }

  revalidatePath("/app");

  /* next part in the same stage, so a finished part moves to the next one instead of
     dropping her on the stage quiz while parts are still open */
  const { data: siblings } = await supabase
    .from("day_tasks")
    .select("id, day_index, status")
    .eq("enrollment_id", task.enrollment_id)
    .eq("stage_id", task.stage_id)
    .order("day_index", { ascending: true });
  const next = ((siblings as { id: string; status: string }[] | null) ?? []).find(
    (row) => row.id !== task.id && row.status !== "done",
  );
  redirect(next ? `/app/day/${next.id}` : "/app?done=1");
}

/** submit the stage project into `projects` with status pending */
export async function submitProjectAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const stageId = String(formData.get("stageId") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const stage = await getStageById(supabase, stageId);
  if (!stage) return { error: "المرحلة مش موجودة." };

  const mode = String(formData.get("mode") ?? "link");
  const link = String(formData.get("link") ?? "").trim();
  const file = formData.get("file");

  let path: string | null = null;
  if (mode === "link" || mode === "video") {
    if (!/^https?:\/\//i.test(link)) return { error: "حط لينك صح يبدأ بـ http." };
    path = link;
  } else if (mode === "file") {
    if (!(file instanceof File) || file.size === 0) return { error: "ارفع ملف المشروع الأول." };
    try {
      path = await uploadProof(supabase, user.id, file, `project-${stageId}`);
    } catch (err) {
      return { error: err instanceof Error ? err.message : "مشكلة في رفع الملف." };
    }
  } else if (!note) {
    return { error: "اكتب شغلك الأول." };
  }

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    stage_id: stageId,
    file_url: path,
    note: note || null,
    status: "pending",
  });
  if (error) return { error: `مشكلة في التسليم: ${error.message}` };

  revalidatePath(`/app/stage/${stageId}`);
  redirect(`/app/stage/${stageId}?submitted=1`);
}

export async function switchTrackAction(formData: FormData): Promise<void> {
  const enrollmentId = String(formData.get("enrollmentId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!enrollmentId) redirect("/app/me");
  await supabase
    .from("enrollments")
    .update({ started_at: new Date().toISOString() })
    .eq("id", enrollmentId)
    .eq("user_id", user.id);
  revalidatePath("/app");
  revalidatePath("/app/me");
  redirect("/app/me");
}

/** stage-level questions: one set at the end of the stage, graded on the server */
export async function gradeStageQuizAction(
  _prev: { score?: number; total?: number; passed?: boolean; error?: string },
  formData: FormData,
): Promise<{ score?: number; total?: number; passed?: boolean; error?: string }> {
  const stageId = String(formData.get("stageId") ?? "");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "لازم تدخل الأول." };
  if (!stageId) return { error: "المرحلة مش معروفة." };

  const questions = await getQuizQuestions(supabase, stageId);
  if (!questions.length) return { error: "المرحلة دي مفيهاش أسئلة لسه." };

  const answers: Record<string, number> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("q_") && typeof value === "string") answers[key.slice(2)] = Number(value);
  }
  const unanswered = questions.filter((q) => answers[q.id] === undefined).length;
  if (unanswered > 0) return { error: `جاوبت ${questions.length - unanswered} من ${questions.length}. كمّل الأسئلة الباقية.` };

  const graded = await supabase.rpc("grade_stage_quiz", { p_stage_id: stageId, p_answers: answers });
  if (!graded.error && typeof graded.data === "number") {
    const score = graded.data;
    return { score, total: questions.length, passed: score >= 70 };
  }

  // fallback: count on the server when the RPC is missing
  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correct_index) correct += 1;
  }
  const score = Math.round((correct / questions.length) * 100);
  return { score, total: questions.length, passed: score >= 70 };
}

/** settings: name, daily minutes, days per week — saved from the settings screen */
export async function saveSettingsAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "لازم تدخل الأول." };

  const name = String(formData.get("name") ?? "").trim();
  const minutes = Math.max(5, Math.min(240, Number(formData.get("minutes") ?? 30) || 30));
  const days = Math.max(1, Math.min(7, Number(formData.get("days") ?? 5) || 5));

  const progress = formData.get("privacy_progress") === "community" ? "community" : "me";

  const { error } = await supabase
    .from("profiles")
    .update({
      name: name || null,
      daily_minutes: minutes,
      days_per_week: days,
      notify_daily_reminder: formData.get("notify_daily") === "on",
      notify_streak: formData.get("notify_streak") === "on",
      notify_community: formData.get("notify_community") === "on",
      notify_badges: formData.get("notify_badges") === "on",
      privacy_progress: progress,
      privacy_streak: formData.get("privacy_streak") === "on",
    })
    .eq("id", user.id);
  if (error) return { error: `مش اتحفظ: ${error.message}` };

  revalidatePath("/app/settings");
  revalidatePath("/app");
  revalidatePath("/app/profile");
  return { ok: true };
}
