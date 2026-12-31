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

  const stage = await getStageById(supabase, task.stage_id);
  const track = stage ? await getTrackById(supabase, stage.track_id) : null;
  const stages = track ? await getStages(supabase, track.id) : [];
  const profile = await getProfile(supabase, user.id);

  const result = await getTaskResult(supabase, task.id);
  const stageTasks = await getStageTasks(supabase, task.enrollment_id, task.stage_id);
  const doneInStage = stageTasks.filter((t) => t.status === "done").length;
  const lessonOrd = Math.max(1, stageTasks.findIndex((row) => row.id === task.id) + 1);

  let activeSourceId: string | null = null;
  let part: { id: string; ord: number; title: string; minutes: number | null; video_id: string | null } | null = null;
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
      part = { id: data.id, ord: data.ord, title: data.title, minutes: data.minutes, video_id: data.video_id };
      source = data.source;
      parts = (await getSourceParts(supabase, data.source ? (data as unknown as { source_id: string }).source_id : ""))
        .map((p) => ({ id: p.id, ord: p.ord, title: p.title, minutes: p.minutes }));
    }
  }

  let videoId: string | null = part?.video_id ?? null;
  let startSeconds = 0;
  if (!task.source_part_id) {
    const progress = await getStageProgress(supabase, task.enrollment_id);
    const chosenId = progress.find((row) => row.stage_id === task.stage_id)?.chosen_source_id ?? null;
    if (chosenId) {
      activeSourceId = chosenId;
      parts = (await getSourceParts(supabase, chosenId)).map((row) => ({
        id: row.id,
        ord: row.ord,
        title: row.title,
        minutes: row.minutes,
      }));
      const { data: srcRow } = await supabase
        .from("sources")
        .select("title_ar, url")
        .eq("id", chosenId)
        .maybeSingle();
      if (srcRow) {
        source = { title_ar: srcRow.title_ar as string, url: (srcRow.url as string | null) ?? null };
        videoId = videoIdFromUrl(source.url);
      }
    }
    startSeconds =
      stageTasks.filter((row) => row.day_index < task.day_index).reduce((sum, row) => sum + (row.minutes ?? 0), 0) * 60;
  }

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
  const nextTask =
    stageTasks.find((row) => row.day_index > task.day_index && row.status !== "done") ?? null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الدرس</h1>
        <p className="page-sub">
          {[stage ? `المرحلة ${ar(ord)}` : "", stageTasks.length ? `الجزء ${ar(lessonOrd)} من ${ar(stageTasks.length)}` : ""]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="crmb">
        {[
          track?.name_ar,
          stage ? `المرحلة ${ar(ord)}: ${stage.name_ar}` : null,
          stageTasks.length ? `الجزء ${ar(lessonOrd)} من ${ar(stageTasks.length)}` : null,
          source ? `المصدر: ${source.title_ar}` : null,
        ]
          .filter(Boolean)
          .map((label, index) => (
            <Link
              className="crmb__item"
              key={`${label}-${index}`}
              href={
                index === 0
                  ? "/app/track"
                  : index === 1
                    ? `/app/stage/${stage?.id ?? ""}`
                    : `/app/stage/${stage?.id ?? ""}/sources`
              }
            >
              {label}
            </Link>
          ))}
      </div>

      <div className="trk">
        <div className="trk__side">
          {stageTasks.length ? (
            <section className="trk-card">
              <div className="rdy-plan__head">
                <h2 className="trk-card__label">فهرس الأجزاء</h2>
                <span className="rdy-plan__count" dir="ltr">{`${ar(lessonOrd)} / ${ar(stageTasks.length)}`}</span>
              </div>
              <div className="lsn-idx">
                {stageTasks.map((row) => {
                  const isNow = row.id === task.id;
                  return (
                    <Link
                      key={row.id}
                      href={`/app/day/${row.id}`}
                      className={`lsn-idx__row${isNow ? " is-now" : ""}${row.status === "done" ? " is-done" : ""}`}
                    >
                      <span className="lsn-idx__num">{ar(row.day_index)}</span>
                      <span className="lsn-idx__title">{partLabel(row.day_index, row.title_ar)}</span>
                      <span className="lsn-idx__min">{shortMinutes(row.minutes)}</span>
                    </Link>
                  );
                })}
              </div>
              <p className="trk-card__meta">دوس على أي جزء تفتحه.</p>
            </section>
          ) : null}

          <section className="trk-card trk-card--peach">
            <h2 className="trk-card__label">وقت النهاردة</h2>
            <p className="trk-card__big">{`${ar(goal)} دقيقة · خلصت ${ar(doneToday)}`}</p>
            <p className="trk-card__meta">
              {doneInStage < stageTasks.length
                ? `فاضل ${countAr(stageTasks.length - doneInStage, nouns.part)} في المرحلة.`
                : "خلصت كل أجزاء المرحلة."}
            </p>
          </section>
        </div>

        <div className="stg">
          <section className="player">
            {videoId ? (
              <iframe
                className="player__frame"
                src={`https://www.youtube-nocookie.com/embed/${videoId}${startSeconds > 0 ? `?start=${startSeconds}` : ""}`}
                title={part ? partLabel(part.ord, part.title) : (task.title_ar ?? "الدرس")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="player__frame player__frame--empty">
                <span className="player__play">
                  <PlayIcon size={20} />
                </span>
                <p className="player__note">مفيش فيديو مرفوع للجزء ده لسه.</p>
              </div>
            )}
            <div className="player__caption">
              <span className="player__title">{part ? partLabel(part.ord, part.title) : task.title_ar ?? "الدرس"}</span>
              <span className="player__time">{minutesLabel(part?.minutes ?? task.minutes)}</span>
            </div>
          </section>

          <div className="plr-actions">
                        <div className="plr-actions__btns">
              {source?.url ? (
                <Link className="btn" href={source.url} target="_blank" rel="noreferrer">
                  افتح المصدر
                </Link>
              ) : null}
              <Link className="btn" href={nextTask ? `/app/day/${nextTask.id}` : "/app"}>
                اللي بعده
              </Link>
              <Link className="btn btn--primary" href={`/app/day/${task.id}/quiz`}>
                {isDone ? "راجع الكويز" : "خلصت الجزء"}
              </Link>
            </div>
          </div>

          {result?.quiz_score !== null && result?.quiz_score !== undefined ? (
            <p className="trk-card__meta">{`نتيجة الكويز: ${ar(result.quiz_score)}٪`}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
