import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckIcon } from "@/components/Icons";
import { StageSources } from "@/components/StageSources";
import {
  getQuizQuestions,
  getSourcePartsMany,
  getStageById,
  getStageSources,
  getStageTasks,
  getTrackById,
} from "@/lib/data";
import { getShell } from "@/lib/shell";
import { ar, countAr, LANG_LABEL, minutesLabel, nouns, partLabel, shortMinutes, SOURCE_TYPE_LABEL } from "@/lib/format";

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match =
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default async function StagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, shell } = await getShell();
  const { enrollment, profile, stages, progress } = shell;

  /* the shell rows are already cached for this request; the stage page only asks for what it alone needs */
  const [stage, sources] = await Promise.all([getStageById(supabase, id), getStageSources(supabase, id)]);
  if (!stage) notFound();
  const [track, partsBySource, tasks, quizRows] = await Promise.all([
    getTrackById(supabase, stage.track_id),
    getSourcePartsMany(
      supabase,
      sources.map((row) => row.source_id),
    ),
    (async () => (enrollment ? getStageTasks(supabase, enrollment.id, id) : []))(),
    getQuizQuestions(supabase, id),
  ]);
  const stageProgress = progress.find((row) => row.stage_id === stage.id) ?? null;
  const partsOf = (sourceId: string) => partsBySource.filter((part) => part.source_id === sourceId);

  const chosenRow =
    sources.find((row) => row.source_id === stageProgress?.chosen_source_id) ??
    sources.find((row) => row.is_default) ??
    sources[0] ??
    null;
  const chosen = chosenRow;
  const isChosen = Boolean(chosenRow && stageProgress?.chosen_source_id === chosenRow.source_id);
  const parts = chosen ? partsOf(chosen.source_id) : [];
  const cards = [];
  for (const link of sources) {
    if (!link.source) continue;
    const sourceParts = partsOf(link.source_id);
    const videoId =
      sourceParts.find((part) => part.video_id)?.video_id ?? videoIdFromUrl(link.source.url);
    cards.push({
      sourceId: link.source_id,
      title: link.source.title_ar,
      meta: [
        SOURCE_TYPE_LABEL[link.source.type] ?? link.source.type,
        LANG_LABEL[link.source.lang],
        link.source.level ?? "",
        shortMinutes(link.source.total_minutes),
        sourceParts.length ? countAr(sourceParts.length, nouns.part) : "",
      ]
        .filter(Boolean)
        .join(" · "),
      minutes: link.source.total_minutes ?? 0,
      partCount: sourceParts.length,
      videoId,
      isChosen: link.source_id === chosenRow?.source_id,
      parts: sourceParts.map((part) => ({ ord: part.ord, title: part.title, minutes: part.minutes })),
    });
  }

  const doneTaskPartIds = new Set(
    tasks.filter((task) => task.status === "done" && task.source_part_id).map((task) => task.source_part_id),
  );
  const nextTask = tasks.find((task) => task.status === "todo") ?? null;
  const doneTasks = tasks.filter((task) => task.status === "done").length;
  /* the stage quiz and the stage project open only when every part of the stage is done */
  const stageFinished = tasks.length > 0 && doneTasks === tasks.length;

  const daily = Math.max(5, profile?.daily_minutes ?? 30);
  const daysPerWeek = Math.min(7, Math.max(1, profile?.days_per_week ?? 5));
  const totalMinutes = chosen?.source?.total_minutes ?? stage.est_minutes ?? 0;
  /* study days at the student's daily minutes, then calendar days at their week,
     so this card and the track page state the same finish day */
  const studyDays = totalMinutes ? Math.ceil(totalMinutes / daily) : 0;
  const estDays = studyDays ? Math.ceil((studyDays * 7) / daysPerWeek) : 0;
  const nextStage = stages.find((s) => s.ord === stage.ord + 1);
  const questions = quizRows.length;
  const learnings: string[] = [];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">
          المرحلة {ar(stage.ord)}: {stage.name_ar}
        </h1>
        <p className="page-sub">
          {track?.name_ar} · {countAr(sources.length, nouns.source)} للمرحلة
        </p>
      </div>

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--teal">
            <h2 className="trk-card__label">وقت المرحلة</h2>
            <p className="trk-card__big">{minutesLabel(totalMinutes)}</p>
            <p className="trk-card__meta">
              بمعدل {countAr(daily, nouns.minute)} في اليوم، {countAr(daysPerWeek, nouns.day)} في الأسبوع ={" "}
              {countAr(estDays, nouns.day)}
            </p>
            <p className="trk-card__meta">تقدر تغيّر الوقت بعد ما تختار المصدر.</p>
          </section>

          {stage.why_ar ? (
            <section className="trk-card trk-card--grow">
              <h2 className="trk-card__label">قبل ما تبدأ</h2>
              <p className="trk-card__body">{stage.why_ar}</p>
            </section>
          ) : null}
        </div>

        <div className="stg">
          {cards.length ? (
            <StageSources
              stageId={stage.id}
              cards={cards}
              nextTaskHref={nextTask ? `/app/day/${nextTask.id}` : null}
            />
          ) : (
            <div className="empty-box">
              <p className="empty-box__title">المرحلة دي لسه من غير مصادر</p>
              <p className="empty-box__body">أول ما تتضاف مصادرها هتلاقيها هنا.</p>
            </div>
          )}

          <div className="stg-panels">
            {learnings.length ? (
              <section className="trk-card">
                <h2 className="trk-card__label">هنتعلم إيه في المرحلة دي</h2>
                <div className="stg-check">
                  {learnings.map((item) => (
                    <div className="stg-check__row" key={item}>
                      <span className="stg-check__mark">
                        <CheckIcon size={10} />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

          </div>

          <section className="trk-card">
            <h2 className="trk-card__label">أسئلة المرحلة</h2>
            <div className="adm-list">
              {stageFinished && questions ? (
                <Link className="adm-row adm-row--tight" href={`/app/stage/${stage.id}/quiz`}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">أسئلة المرحلة</div>
                    <div className="adm-row__meta">
                      {countAr(questions, { one: "سؤال", two: "سؤالين", few: "أسئلة", many: "سؤال" })} · لازم ٧٠٪ للنجاح
                    </div>
                  </div>
                  <span className="adm-pill">ابدأ</span>
                </Link>
              ) : (
                <div className="adm-row adm-row--tight">
                  <div className="adm-row__body">
                    <div className="adm-row__title">أسئلة المرحلة</div>
                    <div className="adm-row__meta">
                      {!questions
                        ? "لسه مفيش أسئلة للمرحلة"
                        : `${ar(doneTasks)} من ${ar(tasks.length)} أجزاء — بتفتح لما تخلصهم كلهم`}
                    </div>
                  </div>
                  <span className="adm-pill">مقفولة</span>
                </div>
              )}

              <h2 className="trk-card__label" style={{ marginTop: 12 }}>مشروع المرحلة</h2>
              {stageFinished ? (
                <Link className="adm-row adm-row--tight" href={`/app/stage/${stage.id}/submit`}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">سلّم شغلك</div>
                    <div className="adm-row__meta">الفريق بيراجعه في يوم على الأكثر</div>
                  </div>
                  <span className="adm-pill">سلّم</span>
                </Link>
              ) : (
                <div className="adm-row adm-row--tight">
                  <div className="adm-row__body">
                    <div className="adm-row__title">سلّم شغلك</div>
                    <div className="adm-row__meta">بيتفتح مع أسئلة المرحلة بعد كل الأجزاء</div>
                  </div>
                  <span className="adm-pill">مقفولة</span>
                </div>
              )}
            </div>
          </section>

          {nextStage ? (
            <div className="notice-strip">
              <span>
                بعد المرحلة دي هتفتح المرحلة {ar(nextStage.ord)}: {nextStage.name_ar}.
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
