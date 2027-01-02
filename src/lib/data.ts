import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type {
  DayTaskRow,
  EnrollmentRow,
  FieldRow,
  ProfileRow,
  ProjectRow,
  QuizQuestionRow,
  SourcePartRow,
  SourceRow,
  StageProgressRow,
  StageRow,
  StageSourceRow,
  TaskResultRow,
  TrackRow,
} from "./types";

export type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/* cached per request: a layout and its page (and the shell) ask for the same session once */
export const requireUser = cache(async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
});

export const requireAdmin = cache(async function requireAdmin() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  if (!profile || profile.role !== "admin") redirect("/app");
  return { supabase, user, profile: profile as ProfileRow };
});

async function _getProfile(supabase: SupabaseServerClient, userId: string) {
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as ProfileRow | null) ?? null;
}

async function _getActiveEnrollment(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<EnrollmentRow | null> {
  const { data } = await supabase
    .from("enrollments")
    .select("*")
    .eq("user_id", userId)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as EnrollmentRow | null) ?? null;
}

export async function getEnrollments(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<(EnrollmentRow & { track: TrackRow | null })[]> {
  const { data } = await supabase
    .from("enrollments")
    .select("*, track:tracks(*)")
    .eq("user_id", userId)
    .order("started_at", { ascending: false });
  return ((data as unknown as (EnrollmentRow & { track: TrackRow | null })[] | null) ?? []);
}

export async function getFields(supabase: SupabaseServerClient): Promise<FieldRow[]> {
  const { data } = await supabase
    .from("fields")
    .select("*")
    .eq("is_published", true)
    .order("sort", { ascending: true });
  return (data as FieldRow[] | null) ?? [];
}

export async function getTracks(supabase: SupabaseServerClient): Promise<TrackRow[]> {
  const { data } = await supabase
    .from("tracks")
    .select("*")
    .eq("is_published", true)
    .order("sort", { ascending: true });
  return (data as TrackRow[] | null) ?? [];
}

async function _getStages(supabase: SupabaseServerClient, trackId: string): Promise<StageRow[]> {
  const { data } = await supabase
    .from("stages")
    .select("*")
    .eq("track_id", trackId)
    .order("ord", { ascending: true });
  return ((data as StageRow[] | null) ?? []).map((s) => ({
    ...s,
    project_criteria: Array.isArray(s.project_criteria) ? s.project_criteria : [],
  }));
}

export async function getTrackStats(supabase: SupabaseServerClient, trackId: string) {
  const stages = await getStages(supabase, trackId);
  const stageIds = stages.map((s) => s.id);
  let sourceCount = 0;
  let minutes = 0;
  let allFree = false;
  /* A stage is studied through ONE source - the one the plan schedules, which is
     the first default by sort. Summing every source on the stage counts the
     alternatives the student will never watch and inflates the whole track.
     perStage carries the same number the stage page and the plan use. */
  const perStage: Record<string, number> = {};
  if (stageIds.length) {
    const { data: links } = await supabase
      .from("stage_sources")
      .select("stage_id, source_id, is_default, sort, source:sources(id,total_minutes,is_free)")
      .in("stage_id", stageIds)
      .order("sort", { ascending: true });
    const rows =
      (links as unknown as {
        stage_id: string;
        is_default: boolean;
        sort: number | null;
        source: { total_minutes: number | null; is_free: boolean } | null;
      }[] | null) ?? [];
    sourceCount = rows.length;
    allFree = rows.length > 0 && rows.every((r) => r.source?.is_free === true);
    for (const stage of stages) {
      const own = rows.filter((r) => r.stage_id === stage.id);
      const chosen = own.find((r) => r.is_default) ?? own[0];
      const length = chosen?.source?.total_minutes ?? stage.est_minutes ?? 0;
      perStage[stage.id] = length;
      minutes += length;
    }
  }
  return { stages, stageCount: stages.length, sourceCount, minutes, allFree, perStage };
}

export async function getStageSources(supabase: SupabaseServerClient, stageId: string) {
  const { data } = await supabase
    .from("stage_sources")
    .select("id, stage_id, source_id, is_default, sort, source:sources(*)")
    .eq("stage_id", stageId)
    .order("sort", { ascending: true });
  return ((data as unknown as (StageSourceRow & { source: SourceRow | null })[] | null) ?? []).filter(
    (row) => row.source,
  );
}

export async function getSourceParts(
  supabase: SupabaseServerClient,
  sourceId: string,
): Promise<SourcePartRow[]> {
  const { data } = await supabase
    .from("source_parts")
    .select("*")
    .eq("source_id", sourceId)
    .order("ord", { ascending: true });
  return (data as SourcePartRow[] | null) ?? [];
}

/** every part of several sources in one round trip, so a stage page does not query per source */
export async function getSourcePartsMany(
  supabase: SupabaseServerClient,
  sourceIds: string[],
): Promise<SourcePartRow[]> {
  if (!sourceIds.length) return [];
  const { data } = await supabase
    .from("source_parts")
    .select("*")
    .in("source_id", sourceIds)
    .order("ord", { ascending: true });
  return (data as SourcePartRow[] | null) ?? [];
}

async function _getStageProgress(
  supabase: SupabaseServerClient,
  enrollmentId: string,
): Promise<StageProgressRow[]> {
  const { data } = await supabase.from("stage_progress").select("*").eq("enrollment_id", enrollmentId);
  return (data as StageProgressRow[] | null) ?? [];
}

export async function getStageTasks(
  supabase: SupabaseServerClient,
  enrollmentId: string,
  stageId: string,
): Promise<DayTaskRow[]> {
  const { data } = await supabase
    .from("day_tasks")
    .select("*")
    .eq("enrollment_id", enrollmentId)
    .eq("stage_id", stageId)
    .order("day_index", { ascending: true });
  return (data as DayTaskRow[] | null) ?? [];
}

export async function getQuizQuestions(
  supabase: SupabaseServerClient,
  stageId: string,
): Promise<QuizQuestionRow[]> {
  // students read through get_stage_quiz() (no correct_index); admins can read the table
  const rpc = await supabase.rpc("get_stage_quiz", { p_stage_id: stageId });
  if (!rpc.error && Array.isArray(rpc.data) && rpc.data.length > 0) {
    return (rpc.data as Omit<QuizQuestionRow, "correct_index">[]).map((q) => ({
      ...q,
      correct_index: -1,
      options: Array.isArray(q.options) ? q.options : [],
    }));
  }

  const { data } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("stage_id", stageId)
    .order("sort", { ascending: true });
  return ((data as QuizQuestionRow[] | null) ?? []).map((q) => ({
    ...q,
    options: Array.isArray(q.options) ? q.options : [],
  }));
}

export type TodayBundle = {
  enrollment: EnrollmentRow;
  track: TrackRow | null;
  field: FieldRow | null;
  stages: StageRow[];
  progress: StageProgressRow[];
  task: (DayTaskRow & { part: SourcePartRow | null; source: SourceRow | null }) | null;
  stage: StageRow | null;
  stageTasks: DayTaskRow[];
  doneToday: number;
  doneCount: number;
  goalMinutes: number;
  recentTasks: (DayTaskRow & { part: SourcePartRow | null })[];
  doneDays: string[];
};

export async function getTodayBundle(
  supabase: SupabaseServerClient,
  userId: string,
  profile: ProfileRow | null,
): Promise<TodayBundle | null> {
  const enrollment = await getActiveEnrollment(supabase, userId);
  if (!enrollment) return null;

  /* these four do not depend on each other: one round trip instead of four */
  const [trackRow, stages, progress, openTasksResult] = await Promise.all([
    getTrackById(supabase, enrollment.track_id),
    getStages(supabase, enrollment.track_id),
    getStageProgress(supabase, enrollment.id),
    supabase
      .from("day_tasks")
      .select("*")
      .eq("enrollment_id", enrollment.id)
      .eq("status", "todo")
      .order("day_index", { ascending: true })
      .limit(1),
  ]);
  const fieldRowPromise = trackRow
    ? supabase.from("fields").select("*").eq("id", trackRow.field_id).maybeSingle()
    : Promise.resolve({ data: null });
  const openTasks = openTasksResult.data;
  const nextTask = ((openTasks as DayTaskRow[] | null) ?? [])[0] ?? null;

  let part: SourcePartRow | null = null;
  let source: SourceRow | null = null;
  if (nextTask?.source_part_id) {
    const { data: partRow } = await supabase
      .from("source_parts")
      .select("*")
      .eq("id", nextTask.source_part_id)
      .maybeSingle();
    part = (partRow as SourcePartRow | null) ?? null;
    if (part) {
      const { data: src } = await supabase.from("sources").select("*").eq("id", part.source_id).maybeSingle();
      source = (src as SourceRow | null) ?? null;
    }
  }

  const stage = nextTask ? stages.find((s) => s.id === nextTask.stage_id) ?? null : null;

  const [stageTasks, doneResult, recentResult, fieldResult] = await Promise.all([
    nextTask ? getStageTasks(supabase, enrollment.id, nextTask.stage_id) : Promise.resolve([]),
    supabase.from("day_tasks").select("id, done_at, minutes").eq("enrollment_id", enrollment.id).eq("status", "done"),
    supabase
      .from("day_tasks")
      .select("*, part:source_parts(*)")
      .eq("enrollment_id", enrollment.id)
      .not("done_at", "is", null)
      .order("done_at", { ascending: false })
      .limit(3),
    fieldRowPromise,
  ]);
  const fieldRow = ((fieldResult as { data: FieldRow | null }).data ?? null) as FieldRow | null;
  const doneRows = doneResult.data;
  const done = (doneRows as { id: string; done_at: string | null; minutes: number | null }[] | null) ?? [];
  const todayKey = new Date().toDateString();
  const doneToday = done
    .filter((t) => t.done_at && new Date(t.done_at).toDateString() === todayKey)
    .reduce((sum, t) => sum + (t.minutes ?? 0), 0);
  const doneDays = Array.from(
    new Set(done.filter((t) => t.done_at).map((t) => new Date(t.done_at as string).toDateString())),
  );

  const recent = recentResult.data;

  return {
    enrollment,
    track: trackRow,
    field: fieldRow,
    stages,
    progress,
    task: nextTask ? { ...nextTask, part, source } : null,
    stage,
    stageTasks,
    doneToday,
    doneCount: done.length,
    goalMinutes: profile?.daily_minutes ?? 30,
    recentTasks: (recent as unknown as (DayTaskRow & { part: SourcePartRow | null })[] | null) ?? [],
    doneDays,
  };
}

export async function getStageProjects(
  supabase: SupabaseServerClient,
  userId: string,
  stageId: string,
): Promise<ProjectRow[]> {
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .eq("stage_id", stageId)
    .order("submitted_at", { ascending: false });
  return (data as ProjectRow[] | null) ?? [];
}

export async function getTaskResult(
  supabase: SupabaseServerClient,
  taskId: string,
): Promise<TaskResultRow | null> {
  const { data } = await supabase
    .from("task_results")
    .select("*")
    .eq("day_task_id", taskId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as TaskResultRow | null) ?? null;
}

export async function getDayTask(supabase: SupabaseServerClient, taskId: string): Promise<DayTaskRow | null> {
  const { data } = await supabase.from("day_tasks").select("*").eq("id", taskId).maybeSingle();
  return (data as DayTaskRow | null) ?? null;
}

export async function getStageById(supabase: SupabaseServerClient, stageId: string): Promise<StageRow | null> {
  const { data } = await supabase.from("stages").select("*").eq("id", stageId).maybeSingle();
  if (!data) return null;
  const stage = data as StageRow;
  return { ...stage, project_criteria: Array.isArray(stage.project_criteria) ? stage.project_criteria : [] };
}

export async function getTrackById(supabase: SupabaseServerClient, trackId: string): Promise<TrackRow | null> {
  const { data } = await supabase.from("tracks").select("*").eq("id", trackId).maybeSingle();
  return (data as TrackRow | null) ?? null;
}

export async function getSourceLibrary(supabase: SupabaseServerClient): Promise<SourceRow[]> {
  const { data } = await supabase.from("sources").select("*").order("created_at", { ascending: false });
  return (data as SourceRow[] | null) ?? [];
}

/** streak = consecutive study days ending today or yesterday */
export function streakFrom(doneDays: string[]): number {
  if (!doneDays.length) return 0;
  const set = new Set(doneDays);
  const day = new Date();
  if (!set.has(day.toDateString())) {
    day.setDate(day.getDate() - 1);
    if (!set.has(day.toDateString())) return 0;
  }
  let count = 0;
  while (set.has(day.toDateString())) {
    count += 1;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

const DAY_MS = 86400000;
function cairoDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/* Streak from real completed tasks: consecutive Cairo days with a done task. */
export async function getStreak(
  supabase: SupabaseServerClient,
  enrollmentId: string,
): Promise<{ days: number; dots: boolean[] }> {
  const { data } = await supabase
    .from("day_tasks")
    .select("done_at")
    .eq("enrollment_id", enrollmentId)
    .not("done_at", "is", null)
    .order("done_at", { ascending: false })
    .limit(400);
  const done = new Set<string>();
  for (const row of (data ?? []) as { done_at: string | null }[]) {
    if (row.done_at) done.add(cairoDay(new Date(row.done_at)));
  }
  const now = Date.now();
  const dots: boolean[] = [];
  for (let i = 6; i >= 0; i--) dots.push(done.has(cairoDay(new Date(now - i * DAY_MS))));
  let days = 0;
  for (let i = 0; i < 400; i++) {
    if (done.has(cairoDay(new Date(now - i * DAY_MS)))) days++;
    else if (i > 0) break;
  }
  return { days, dots };
}

export type SliceQuestionRow = {
  id: string;
  question_ar: string;
  options: string[];
  sort: number;
  start_second: number;
};

/** questions attached to this source inside [from, to) seconds — no answer key */
export async function getSliceQuestions(
  supabase: SupabaseServerClient,
  sourceId: string,
  from: number,
  to: number,
): Promise<SliceQuestionRow[]> {
  const rpc = await supabase.rpc("get_slice_quiz", {
    p_source_id: sourceId,
    p_from: from,
    p_to: to,
  });
  if (rpc.error || !Array.isArray(rpc.data)) return [];
  return (rpc.data as SliceQuestionRow[]).map((row) => ({
    ...row,
    options: Array.isArray(row.options) ? row.options : [],
  }));
}

export async function getTrackBySlug(
  supabase: SupabaseServerClient,
  slug: string,
): Promise<TrackRow | null> {
  const { data } = await supabase.from("tracks").select("*").eq("slug", slug).maybeSingle();
  return (data as TrackRow | null) ?? null;
}


/* The app shell and the page inside it ask for the same rows in one request.
   cache() keeps one round trip per row set instead of two. */
export const getProfile = cache(_getProfile);
export const getActiveEnrollment = cache(_getActiveEnrollment);
export const getStages = cache(_getStages);
export const getStageProgress = cache(_getStageProgress);
