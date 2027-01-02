import Link from "next/link";
import {
  getActiveEnrollment,
  getTrackBySlug,
  getProfile,
  getStageProgress,
  getStages,
  getTrackById,
  getTrackStats,
  requireUser,
} from "@/lib/data";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";
import { startTrackAction } from "@/app/actions/study";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track: requestedSlug } = await searchParams;
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);

  if (!enrollment) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">مساري</h1>
          <p className="page-sub">لسه مفيش مسار</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">لسه مفيش مسار</p>
          <p className="empty-box__body">اختار مسارك وبعدها هتلاقي هنا كل مراحله وتقدمك.</p>
          <Link className="btn btn--primary" href="/onboarding/field" style={{ marginTop: 14 }}>
            اختار مسارك
          </Link>
        </div>
      </div>
    );
  }

  const track = await getTrackById(supabase, enrollment.track_id);

  const requested =
    requestedSlug && requestedSlug !== track?.slug ? await getTrackBySlug(supabase, requestedSlug) : null;
  if (requested) {
    const requestedStages = await getStages(supabase, requested.id);
    const requestedStats = await getTrackStats(supabase, requested.id);
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">{requested.name_ar}</h1>
          <p className="page-sub">
            {countAr(requestedStats.stageCount, nouns.stage)} ·{" "}
            {countAr(requestedStats.sourceCount, nouns.source)} ·{" "}
            {countAr(Math.round(requestedStats.minutes / 60), nouns.hour)}
          </p>
        </div>

        <div className="notice-strip">
          <span>المسار دا مش مسارك الحالي. لو عايز تبدأه، هيتفتح من مرحلته الأولى.</span>
        </div>

        <div className="stg">
          {requestedStages.map((stage) => (
            <section className="trk-card" key={stage.id}>
              <div className="stg-parts__head">
                <h2 className="trk-card__label">{`المرحلة ${ar(stage.ord)}: ${stage.name_ar}`}</h2>
                {stage.est_minutes ? <span className="pill pill--sm">{minutesLabel(stage.est_minutes)}</span> : null}
              </div>
              {stage.outcome_ar ? <p className="trk-card__body">{stage.outcome_ar}</p> : null}
            </section>
          ))}

          <div className="stg-actions">
            <span className="stg-actions__hint">تقدر ترجع لمسيارك الحالي من غير ما تغيّر حاجة.</span>
            <div className="stg-actions__btns">
              <Link className="btn" href="/app/track">
                رجوع لمساري
              </Link>
              <form action={startTrackAction}>
                <input type="hidden" name="trackId" value={requested.id} />
                <button className="btn btn--primary" type="submit">
                  ابدأ المسار دا
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = await getTrackStats(supabase, enrollment.track_id);
  const progress = await getStageProgress(supabase, enrollment.id);
  const stages = await getStages(supabase, enrollment.track_id);

  const doneStages = progress.filter((p) => p.status === "done").length;
  const currentStage = stages.find(
    (stage) => progress.find((p) => p.stage_id === stage.id)?.status !== "done",
  );
  const remainingMinutes = stages
    .filter((stage) => progress.find((p) => p.stage_id === stage.id)?.status !== "done")
    .reduce((sum, stage) => sum + (stats.perStage[stage.id] ?? 0), 0);
  const daily = Math.max(5, profile?.daily_minutes ?? 30);
  const daysPerWeek = Math.min(7, Math.max(1, profile?.days_per_week ?? 5));
  /* the stage's minutes come from the same per-stage figure as the track total;
     study days at the student's daily minutes, then calendar days at their week */
  const currentMinutes = currentStage ? (stats.perStage[currentStage.id] ?? 0) : 0;
  const studyDays = currentMinutes ? Math.ceil(currentMinutes / daily) : 0;
  const stageDays = studyDays ? Math.ceil((studyDays * 7) / daysPerWeek) : 0;
  const pct = stats.stageCount ? Math.round((doneStages / stats.stageCount) * 100) : 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{track?.name_ar}</h1>
        <p className="page-sub">
          {countAr(stats.stageCount, nouns.stage)} · {countAr(stats.sourceCount, nouns.source)} ·{" "}
          {countAr(Math.round(stats.minutes / 60), nouns.hour)}
        </p>
      </div>

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">تقدّمك</h2>
            <p className="trk-card__big">
              {doneStages === 0
                ? "لسه مبديتش"
                : doneStages === 1
                  ? "خلصت مرحلة واحدة"
                  : `خلصت ${countAr(doneStages, nouns.stage)}`}
            </p>
            <div className="trk-progress">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="trk-card__meta">
              فاضل {countAr(Math.max(0, stats.stageCount - doneStages), nouns.stage)}
              {remainingMinutes ? ` · ${countAr(Math.round(remainingMinutes / 60), nouns.hour)}` : ""}
            </p>
          </section>

          <section className="trk-card trk-card--teal">
            <h2 className="trk-card__label">هتطلع بيه</h2>
            {currentStage?.outcome_ar ? (
              <p className="trk-card__body">{currentStage.outcome_ar}</p>
            ) : null}
          </section>

          <section className="trk-card trk-card--time">
            <h2 className="trk-card__label">وقتك</h2>
            <div className="trk-time">
              <div className="trk-time__row">
                <span>في اليوم</span>
                <b>{ar(daily)} دقيقة</b>
              </div>
              <div className="trk-time__row">
                <span>الأيام</span>
                <b>{countAr(daysPerWeek, nouns.day)}</b>
              </div>
              <div className="trk-time__row">
                <span>المرحلة تخلص في</span>
                <b>{stageDays ? countAr(stageDays, nouns.day) : "—"}</b>
              </div>
            </div>
            {currentStage ? (
              <Link className="btn btn--block trk-time__btn" href={`/app/plan/${currentStage.id}`}>
                عدل وقتك
              </Link>
            ) : null}
          </section>
        </div>

        <div className="trk__steps">
          {stages.map((stage) => {
            const stageProgress = progress.find((p) => p.stage_id === stage.id);
            const status = stageProgress?.status ?? "locked";
            const isDone = status === "done";
            const isNow = currentStage?.id === stage.id;
            return (
              <div className="trk-step" key={stage.id}>
                <span className={`trk-num${isDone ? " trk-num--done" : isNow ? " trk-num--now" : ""}`}>
                  {ar(stage.ord)}
                </span>
                <article className={`trk-stage${isNow ? " trk-stage--now" : ""}${isDone ? " trk-stage--done" : ""}`}>
                  <div className="trk-stage__body">
                    <h3 className="trk-stage__title">{stage.name_ar}</h3>
                    {isDone ? (
                      stage.outcome_ar ? <p className="trk-stage__sub">{stage.outcome_ar}</p> : null
                    ) : status === "locked" ? (
                      <p className="trk-stage__sub">
                        يفتح بعد ما تخلص المرحلة {ar(Math.max(1, stage.ord - 1))}
                      </p>
                    ) : stage.why_ar || stage.outcome_ar ? (
                      <p className="trk-stage__sub">{stage.why_ar ?? stage.outcome_ar}</p>
                    ) : null}
                  </div>
                  <div className="trk-stage__actions">
                    {isDone ? (
                      <>
                        <span className="pill pill--teal">خلص</span>
                        <Link className="btn btn--sm" href={`/app/stage/${stage.id}`}>
                          راجع
                        </Link>
                      </>
                    ) : status === "locked" ? (
                      <span className="btn btn--sm btn--disabled">مقفولة</span>
                    ) : (
                      <>
                        <Link className="btn btn--sm" href="/app">
                          دلوقتي
                        </Link>
                        <Link className="btn btn--sm btn--primary" href={`/app/stage/${stage.id}`}>
                          ادخل المرحلة
                        </Link>
                      </>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
