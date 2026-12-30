import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getActiveEnrollment,
  getProfile,
  getSourceParts,
  getStageById,
  getStageSources,
  getStageProgress,
  getStageTasks,
  getStages,
  getTrackById,
  requireUser,
} from "@/lib/data";
import { ar, countAr, isoDate, minutesLabel, nounFor, nouns, partLabel, shortDateLabel, weekdayName } from "@/lib/format";

const DAY_MS = 86400000;

export async function PlanScreen({
  stageId,
  backHref,
  backLabel = "رجوع للمرحلة",
  showTabs = false,
}: {
  stageId: string;
  backHref: string;
  backLabel?: string;
  showTabs?: boolean;
}) {
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, stageId);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const stages = track ? await getStages(supabase, track.id) : [];
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);
  if (!enrollment) notFound();

  const progress = await getStageProgress(supabase, enrollment.id);
  const stageProgress = progress.find((row) => row.stage_id === stage.id);
  const sources = await getStageSources(supabase, stage.id);
  const chosen =
    sources.find((row) => row.source_id === stageProgress?.chosen_source_id) ??
    sources.find((row) => row.is_default) ??
    sources[0] ??
    null;
  const parts = chosen ? await getSourceParts(supabase, chosen.source_id) : [];
  const tasks = await getStageTasks(supabase, enrollment.id, stage.id);

  const daily = profile?.daily_minutes ?? 30;
  const totalMinutes = tasks.reduce((sum, task) => sum + (task.minutes ?? 0), 0);
  const doneCount = tasks.filter((task) => task.status === "done").length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const dayKeys = Array.from(new Set(tasks.map((task) => task.scheduled_for).filter(Boolean))) as string[];
  const lastDate = dayKeys.length ? dayKeys[dayKeys.length - 1] : null;
  const nextStage = stages.find((s) => s.ord === stage.ord + 1);

  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today.getTime() + i * DAY_MS);
    const key = isoDate(date);
    const minutes = tasks
      .filter((task) => task.scheduled_for === key)
      .reduce((sum, task) => sum + (task.minutes ?? 0), 0);
    return { key, date, minutes, isToday: i === 0 };
  });

  const upcoming = tasks.filter((task) => task.status !== "done").slice(0, 3);
  const todayKey = isoDate(new Date());
  const firstTask = upcoming[0] ?? null;
  const nextSessions = upcoming.slice(0, 2);
  const reminderHour = profile?.reminder_hour ?? 19;
  const reminderLabel = `${ar(reminderHour % 12 || 12)} ${reminderHour < 12 ? "ص" : "م"}`;
  const sessionDayLabel = (scheduledFor: string | null, reminder: string) => {
    if (!scheduledFor) return reminder;
    return scheduledFor === todayKey ? `النهاردة ${reminder}` : `${shortDateLabel(scheduledFor)} · ${reminder}`;
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">خطتك جاهزة</h1>
        <p className="page-sub">
          {`المرحلة ${ar(stage.ord)} · ${stage.name_ar} · بعد اختيار الوقت`}
        </p>
      </div>

      {showTabs ? (
        <div className="me-tabs">
          <div className="me-tabs__switcher">
            <Link className="pill" href="/app/me">
              تقدُّمي
            </Link>
            <span className="pill pill--on">الخطة</span>
          </div>
        </div>
      ) : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--teal">
            <div className="rdy-plan__head">
              <h2 className="trk-card__label">خطة المرحلة</h2>
              <span className="rdy-plan__count">{countAr(tasks.length, nouns.part)}</span>
            </div>
            <div className="trk-progress">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="trk-card__meta">{`${minutesLabel(totalMinutes)} إجمالي`}</p>
            <p className="trk-card__meta">{`${countAr(dayKeys.length, nouns.day)} · ${countAr(daily, nouns.minute)} في اليوم`}</p>
          </section>

          {nextStage ? (
            <section className="trk-card">
              <h2 className="trk-card__label">بعد المرحلة دي</h2>
              <p className="trk-card__body">
                {`المرحلة ${ar(nextStage.ord)}: ${nextStage.name_ar} — يفتح لوحدها لما تخلص ${countAr(tasks.length, nouns.part)}.`}
              </p>
            </section>
          ) : null}
        </div>

        <div className="stg">
          <section className="rdy-stats">
            <div className="rdy-stats__head">
              <span className="rdy-stats__title">
                خطتك اتظبطت
                <span className="rdy-stats__tick">✓</span>
              </span>
              <span className="pill pill--sm">{`المرحلة ${ar(stage.ord)} · ${stage.name_ar}`}</span>
            </div>
            <div className="rdy-stats__grid">
              <div className="rdy-tile">
                <b>{ar(daily)}</b>
                <span>دقيقة في اليوم</span>
              </div>
              <div className="rdy-tile">
                <b>{ar(dayKeys.length)}</b>
                <span>{nounFor(dayKeys.length, nouns.day)}</span>
              </div>
              <div className="rdy-tile">
                <b>{lastDate ? shortDateLabel(lastDate) : "—"}</b>
                <span>آخر يوم في المرحلة</span>
              </div>
              <div className="rdy-tile">
                <b>{reminderLabel}</b>
                <span>وقت التذكير</span>
              </div>
            </div>
          </section>

          <section className="trk-card">
            <div className="rdy-plan__top">
              <h2 className="trk-card__label">أيامك الجاية</h2>
              <span className="pill pill--sm">الخطة اتظبطت يوم بيوم</span>
            </div>
            <div className="rdy-week">
              {week.map((day) => (
                <div key={day.key} className={`rdy-day${day.isToday ? " is-today" : ""}${day.minutes ? "" : " is-off"}`}>
                  <span className="rdy-day__name">{day.isToday ? "النهاردة" : weekdayName(day.date)}</span>
                  <span className="rdy-day__min">{day.minutes ? `${ar(day.minutes)} د` : "راحة"}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="trk-card">
            <div className="rdy-plan__top">
              <h2 className="trk-card__label">{`أول ${ar(nextSessions.length || 2)} جلسات`}</h2>
              <span className="pill pill--sm">{countAr(tasks.length, nouns.part)}</span>
            </div>
            <div className="rdy-plan">
              {nextSessions.map((task) => (
                <Link key={task.id} href={`/app/day/${task.id}`} className="rdy-sess">
                  <span className="rdy-sess__day">{sessionDayLabel(task.scheduled_for, reminderLabel)}</span>
                  <span className="rdy-sess__title">
                    {partLabel(task.day_index, task.title_ar)}
                    <span className="rdy-sess__min">{` · ${ar(task.minutes ?? 0)} د`}</span>
                  </span>
                  <span className={`me-idx__state${task.status === "done" ? " me-idx__state--done" : ""}`}>
                    {task.status === "done" ? "خلص" : "لسه"}
                  </span>
                </Link>
              ))}
              {nextSessions.length ? null : <p className="me-empty">مفيش جلسات فاضلة في المرحلة دي.</p>}
            </div>
          </section>

          <div className="notice-strip">
            <span>
              {`لو فوتت يوم، الخطة بتتظبط لوحدها — آخر يوم ليك ${lastDate ? shortDateLabel(lastDate) : "—"}، والخطة بتنقص لو خلّصت جزئين في يوم.`}
            </span>
            <span aria-hidden="true">ℹ️</span>
          </div>

          <div className="rdy-foot">
            {firstTask ? (
              <Link className="btn btn--primary rdy-go" href={`/app/day/${firstTask.id}`}>
                {`ابدأ ${partLabel(firstTask.day_index, null)}`}
              </Link>
            ) : (
              <Link className="btn btn--primary rdy-go" href={backHref}>
                {backLabel}
              </Link>
            )}
            <Link className="btn" href="/app">
              أعمل النهاردة
            </Link>
            <span className="rdy-foot__note">تقدر تغيّر من الإعدادات</span>
          </div>
        </div>
      </div>
    </div>
  );
}
