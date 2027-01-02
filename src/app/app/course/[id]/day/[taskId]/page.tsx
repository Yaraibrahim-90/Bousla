import { notFound } from "next/navigation";
import { DayView } from "@/components/DayView";
import { completeCourseDayAction } from "@/app/actions/courses";
import { getSourcePartsMany, requireUser } from "@/lib/data";
import { ar, countAr, minutesLabel, nouns, partLabel, shortMinutes } from "@/lib/format";

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

/* a course day is a stage day: same component, same index, same player, same three buttons */
export default async function CourseDayPage({ params }: { params: Promise<{ id: string; taskId: string }> }) {
  const { id, taskId } = await params;
  const { supabase, user } = await requireUser();

  const [courseRes, enrollRes] = await Promise.all([
    supabase.from("courses").select("id, title_ar").eq("id", id).maybeSingle(),
    supabase
      .from("course_enrollments")
      .select("id, source_id, daily_minutes")
      .eq("course_id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as { id: string; title_ar: string };
  const enrollment = enrollRes.data as { id: string; source_id: string | null; daily_minutes: number | null } | null;
  if (!enrollment) notFound();

  const [taskRes, profileRes] = await Promise.all([
    supabase
      .from("course_tasks")
      .select("id, day_index, minutes, title_ar, status, source_part_id, scheduled_for, done_at")
      .eq("course_enrollment_id", enrollment.id)
      .order("day_index", { ascending: true }),
    supabase.from("profiles").select("daily_minutes").eq("id", user.id).maybeSingle(),
  ]);
  const tasks = ((taskRes.data ?? []) as unknown) as {
    id: string;
    day_index: number;
    minutes: number | null;
    title_ar: string | null;
    status: string;
    source_part_id: string | null;
    done_at?: string | null;
  }[];
  const task = tasks.find((row) => row.id === taskId);
  if (!task) notFound();

  const [sourceRes, parts] = await Promise.all([
    enrollment.source_id
      ? supabase.from("sources").select("title_ar, url").eq("id", enrollment.source_id).maybeSingle()
      : Promise.resolve({ data: null }),
    enrollment.source_id ? getSourcePartsMany(supabase, [enrollment.source_id]) : Promise.resolve([]),
  ]);
  const source = sourceRes.data as { title_ar: string; url: string | null } | null;
  const part = task.source_part_id ? parts.find((row) => row.id === task.source_part_id) ?? null : null;

  const videoId = part?.video_id ?? videoIdFromUrl(source?.url);
  /* the day's slice of the video: everything before it, then this day's own minutes */
  const startSeconds = tasks.filter((row) => row.day_index < task.day_index).reduce((sum, row) => sum + (row.minutes ?? 0), 0) * 60;
  const endSeconds = startSeconds + (task.minutes ?? 0) * 60;

  const doneCount = tasks.filter((row) => row.status === "done").length;
  const doneToday = tasks.filter(
    (row) =>
      row.status === "done" &&
      (row as { done_at?: string | null }).done_at &&
      new Date((row as { done_at?: string | null }).done_at as string).toDateString() === new Date().toDateString(),
  ).length;
  const lessonOrd = tasks.findIndex((row) => row.id === task.id) + 1;
  /* «اللي بعده» moves one part forward and records nothing */
  const nextTask = tasks.find((row) => row.day_index === task.day_index + 1) ?? null;
  const goal = enrollment.daily_minutes ?? (profileRes.data as { daily_minutes: number | null } | null)?.daily_minutes ?? 30;
  const isDone = task.status === "done";
  const captionTitle =
    task.title_ar && /[0-9\u0660-\u0669]/.test(task.title_ar) ? ar(task.title_ar) : part ? partLabel(part.ord, part.title) : partLabel(task.day_index, task.title_ar);

  return (
    <DayView
      headSub={`كورس ${course.title_ar} · الجزء ${ar(lessonOrd)} من ${ar(tasks.length)}`}
      crumbs={[
        { label: course.title_ar, href: `/app/course/${id}` },
        { label: `الجزء ${ar(lessonOrd)} من ${ar(tasks.length)}`, href: `/app/course/${id}/plan` },
        ...(source ? [{ label: `المصدر: ${source.title_ar}`, href: `/app/course/${id}/sources` }] : []),
      ]}
      indexCount={`${ar(lessonOrd)} / ${ar(tasks.length)}`}
      indexRows={tasks.map((row) => ({
        id: row.id,
        href: `/app/course/${id}/day/${row.id}`,
        num: ar(row.day_index),
        title: partLabel(row.day_index, row.title_ar),
        minutes: shortMinutes(row.minutes),
        isNow: row.id === task.id,
        isDone: row.status === "done",
      }))}
      today={{
        big: `${ar(goal)} دقيقة · خلصت ${ar(doneToday)}`,
        note:
          doneCount < tasks.length
            ? `فاضل ${countAr(tasks.length - doneCount, nouns.day)} في الكورس.`
            : "خلصت كل أيام الكورس.",
      }}
      player={{
        videoId,
        startSeconds,
        endSeconds,
        emptyNote: "المصدر اللي اخترته مش فيه فيديو يتفتح هنا.",
        captionTitle,
        captionTime: minutesLabel(task.minutes),
      }}
      actions={{
        sourceUrl: source?.url ?? null,
        nextHref: nextTask ? `/app/course/${id}/day/${nextTask.id}` : `/app/course/${id}/plan`,
        done: isDone,
        doneLabel: "خلصت الجزء",
        complete: (
          <form action={completeCourseDayAction}>
            <input type="hidden" name="courseId" value={id} />
            <input type="hidden" name="taskId" value={task.id} />
            <button className="btn btn--primary" type="submit">
              خلصت الجزء ✓
            </button>
          </form>
        ),
      }}
      quizNote={null}
    />
  );
}
