import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PlayIcon } from "@/components/Icons";
import {
  getDayTask,
  getProfile,
  getQuizQuestions,
  getSourceParts,
  getStageById,
  getStageProgress,
  getStageTasks,
  getStages,
  getTaskResult,
  getTrackById,
  requireUser,
} from "@/lib/data";
import { ar, countAr, minutesLabel, nouns, partLabel, shortMinutes } from "@/lib/format";
import { CompletePart } from "@/components/CompletePart";
import { DayView } from "@/components/DayView";

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match =
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default async function DayTaskPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  const { supabase, user } = await requireUser();
  const task = await getDayTask(supabase, taskId);
  // A task id stops existing when the plan is regenerated (new source, new time).
  // Send the student to today's lesson instead of a 404 they cannot act on.
  if (!task) redirect("/today");

  const [stage, profile, result, stageTasks, progress] = await Promise.all([
    getStageById(supabase, task.stage_id),
    getProfile(supabase, user.id),
    getTaskResult(supabase, task.id),
    getStageTasks(supabase, task.enrollment_id, task.stage_id),
    getStageProgress(supabase, task.enrollment_id),
  ]);
  const trackPromise = stage ? getTrackById(supabase, stage.track_id) : Promise.resolve(null);
  const stagesPromise = stage ? getStages(supabase, stage.track_id) : Promise.resolve([]);
  const doneInStage = stageTasks.filter((t) => t.status === "done").length;
  const lessonOrd = Math.max(1, stageTasks.findIndex((row) => row.id === task.id) + 1);

  let activeSourceId: string | null = null;
  let part: {
    id: string;
    ord: number;
    title: string;
    minutes: number | null;
    video_id: string | null;
    start_seconds?: number | null;
  } | null = null;
  let source: { title_ar: string; url: string | null } | null = null;
  let parts: { id: string; ord: number; title: string; minutes: number | null }[] = [];
  if (task.source_part_id) {
    const row = await supabase
      .from("source_parts")
      .select("*, source:sources(*)")
      .eq("id", task.source_part_id)
      .maybeSingle();
    const data = row.data as
      | ({ id: string; ord: number; title: string; minutes: number | null; video_id: string | null; source: { title_ar: string; url: string | null } | null })
      | null;
    if (data) {
      activeSourceId = (data as unknown as { source_id: string }).source_id ?? null;
      part = {
        id: data.id,
        ord: data.ord,
        title: data.title,
        minutes: data.minutes,
        video_id: data.video_id,
        start_seconds: (data as unknown as { start_seconds?: number | null }).start_seconds ?? null,
      };
      source = data.source;
      parts = (await getSourceParts(supabase, (data as unknown as { source_id: string }).source_id))
        .map((p) => ({ id: p.id, ord: p.ord, title: p.title, minutes: p.minutes }));
    }
  }

  let videoId: string | null = part?.video_id ?? null;
  /* the player opens where this day starts in the video: the minutes of the days before it, added up */
  let startSeconds = 0;
  if (!task.source_part_id) {
    const chosenId = progress.find((row) => row.stage_id === task.stage_id)?.chosen_source_id ?? null;
    if (chosenId) {
      activeSourceId = chosenId;
      const [chosenParts, srcRes] = await Promise.all([
        getSourceParts(supabase, chosenId),
        supabase.from("sources").select("title_ar, url").eq("id", chosenId).maybeSingle(),
      ]);
      parts = chosenParts.map((row) => ({
        id: row.id,
        ord: row.ord,
        title: row.title,
        minutes: row.minutes,
      }));
      const srcRow = srcRes.data;
      if (srcRow) {
        source = { title_ar: srcRow.title_ar as string, url: (srcRow.url as string | null) ?? null };
        videoId = videoIdFromUrl(source.url);
      }
    }
    if (!startSeconds) {
      startSeconds =
        stageTasks.filter((row) => row.day_index < task.day_index).reduce((sum, row) => sum + (row.minutes ?? 0), 0) * 60;
    }
  }

  const [track, stages] = await Promise.all([trackPromise, stagesPromise]);

  const doneToday = stageTasks.filter(
    (t) => t.status === "done" && t.done_at && new Date(t.done_at).toDateString() === new Date().toDateString(),
  ).length;
  const isDone = task.status === "done";
  const ord = stage ? stages.findIndex((s) => s.id === stage.id) + 1 : 0;
  const goal = profile?.daily_minutes ?? 30;
  const sliceStart =
    stageTasks
      .filter((row) => row.day_index < task.day_index)
      .reduce((sum, row) => sum + (row.minutes ?? 0), 0) * 60;
  const sliceEnd = sliceStart + (task.minutes ?? 0) * 60;
  /* «اللي بعده» moves one part forward and records nothing */
  const nextTask = stageTasks.find((row) => row.day_index === task.day_index + 1) ?? null;

  return (
    <DayView
      headSub={[stage ? `المرحلة ${ar(ord)}` : "", stageTasks.length ? `الجزء ${ar(lessonOrd)} من ${ar(stageTasks.length)}` : ""]
        .filter(Boolean)
        .join(" · ")}
      crumbs={[
        { label: track?.name_ar ?? "مساري", href: "/app/track" },
        { label: stage ? `المرحلة ${ar(ord)}: ${stage.name_ar}` : "المرحلة", href: `/app/stage/${stage?.id ?? ""}` },
        {
          label: stageTasks.length ? `الجزء ${ar(lessonOrd)} من ${ar(stageTasks.length)}` : "الجزء",
          href: `/app/stage/${stage?.id ?? ""}/sources`,
        },
        ...(source ? [{ label: `المصدر: ${source.title_ar}`, href: `/app/stage/${stage?.id ?? ""}/sources` }] : []),
      ]}
      indexCount={`${ar(lessonOrd)} / ${ar(stageTasks.length)}`}
      indexRows={stageTasks.map((row) => ({
        id: row.id,
        href: `/app/day/${row.id}`,
        num: ar(row.day_index),
        title: partLabel(row.day_index, row.title_ar),
        minutes: shortMinutes(row.minutes),
        isNow: row.id === task.id,
        isDone: row.status === "done",
      }))}
      today={{
        big: `${ar(goal)} دقيقة · خلصت ${ar(doneToday)}`,
        note:
          doneInStage < stageTasks.length
            ? `فاضل ${countAr(stageTasks.length - doneInStage, nouns.part)} في المرحلة.`
            : "خلصت كل أجزاء المرحلة.",
      }}
      player={{
        videoId,
        startSeconds,
        endSeconds: sliceEnd,
        emptyNote: "مفيش فيديو مرفوع للجزء ده لسه.",
        captionTitle:
          task.title_ar && /[0-9\u0660-\u0669]/.test(task.title_ar)
            ? ar(task.title_ar)
            : part
              ? partLabel(part.ord, part.title)
              : task.title_ar ?? "الدرس",
        captionTime: minutesLabel(part?.minutes ?? task.minutes),
      }}
      actions={{
        sourceUrl: source?.url ?? null,
        nextHref: nextTask ? `/app/day/${nextTask.id}` : "/app",
        done: isDone,
        doneLabel: "خلصت الجزء",
        complete: <CompletePart taskId={task.id} />,
      }}
      quizNote={
        result?.quiz_score !== null && result?.quiz_score !== undefined ? `نتيجة الكويز: ${ar(result.quiz_score)}٪` : null
      }
    />
  );
}
