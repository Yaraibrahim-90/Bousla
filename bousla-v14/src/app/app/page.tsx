import Link from "next/link";
import { getProfile, getTodayBundle, requireUser, streakFrom } from "@/lib/data";
import { ar, countAr, dateLabel, minutesLabel, nouns, partLabel } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  done: "خلصت",
  todo: "كمل",
  skipped: "معمول",
};

export default async function TodayPage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const bundle = await getTodayBundle(supabase, user.id, profile);

  if (!bundle) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">النهاردة</h1>
          <p className="page-sub">{dateLabel(new Date())}</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">لسه مختارتش مسار</p>
          <p className="empty-box__body">اختار مجالك ومسارك، وبعدها بنعملك خطة يومية على قد وقتك.</p>
          <Link className="btn btn--primary" href="/onboarding/field" style={{ marginTop: 14 }}>
            اختار مسارك
          </Link>
        </div>
      </div>
    );
  }

  const streak = streakFrom(bundle.doneDays);
  const stageOrd = bundle.stage
    ? bundle.stages.findIndex((s) => s.id === bundle.stage!.id) + 1
    : 0;
  const doneInStage = bundle.stageTasks.filter((t) => t.status === "done").length;
  const stagePct = bundle.stageTasks.length
    ? Math.round((doneInStage / bundle.stageTasks.length) * 100)
    : 0;
  const lessonNo = bundle.stageTasks.length
    ? Math.min(doneInStage + 1, bundle.stageTasks.length)
    : 0;

  return (
    <div className="page">
      <div className="tdy-head">
        {bundle.stage ? (
          <span className="tdy-head__chip">
            {[bundle.field?.name_ar ?? bundle.track?.name_ar ?? "", `المرحلة ${ar(stageOrd)}`]
              .filter(Boolean)
              .join(" · ")}
          </span>
        ) : null}
        <h1 className="page-title">النهاردة</h1>
        <p className="page-sub">
          {dateLabel(new Date())}
          {streak > 0 ? ` · ستريك ${countAr(streak, nouns.day)}` : ""}
        </p>
      </div>

      {bundle.task ? (
        <section className="tdy-hero">
          <div className="tdy-hero__copy">
            <span className="tdy-hero__kicker">{bundle.doneDays.length ? "كمل من حيث وقفت" : "ابدأ أول درس"}</span>
            <h2 className="tdy-hero__title">
              {bundle.stage ? `المرحلة ${ar(stageOrd)}: ${bundle.stage.name_ar}` : bundle.task.title_ar}
            </h2>
            <p className="tdy-hero__meta">
              {[
                bundle.field?.name_ar ?? bundle.track?.name_ar ?? "",
                bundle.stageTasks.length
                  ? `الدرس ${ar(lessonNo)} من ${ar(bundle.stageTasks.length)}`
                  : "",
                `${ar(bundle.task.minutes ?? 0)} دقيقة`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="tdy-hero__actions">
            <Link className="btn btn--primary" href={`/app/day/${bundle.task.id}`}>
              {bundle.doneDays.length ? "كمل الدرس" : "ابدأ الدرس"}
            </Link>
            {bundle.stage ? (
              <Link className="btn" href={`/app/stage/${bundle.stage.id}/sources`}>
                غيّر المصدر
              </Link>
            ) : null}
          </div>
          <div className="tdy-hero__bar">
            <span style={{ width: `${stagePct}%` }} />
          </div>
        </section>
      ) : (
        <section className="tdy-hero tdy-hero--done">
          <div className="tdy-hero__copy">
            <span className="tdy-hero__kicker">
              {bundle.stage ? `المرحلة ${ar(stageOrd)}: ${bundle.stage.name_ar}` : ""}
            </span>
            <h2 className="tdy-hero__title">خلصت كل دروس المرحلة</h2>
            <p className="tdy-hero__meta">سلّم مشروع المرحلة عشان تفتح اللي بعدها.</p>
          </div>
          {bundle.stage ? (
            <div className="tdy-hero__actions">
              <Link className="btn btn--primary" href={`/app/stage/${bundle.stage.id}/submit`}>
                سلّم المشروع
              </Link>
            </div>
          ) : null}
        </section>
      )}

      <div className="tdy-stats">
        <div className="stat-card">
          <span className="stat-card__num">{countAr(bundle.task?.minutes ?? 0, nouns.minute)}</span>
          <span className="stat-card__label">خطة النهاردة</span>
        </div>
        <div className="stat-card stat-card--on">
          <span className="stat-card__num">
            {bundle.doneCount ? countAr(bundle.doneCount, nouns.lesson) : "لسه"}
          </span>
          <span className="stat-card__label">خلصتهم</span>
        </div>
      </div>

      <div className="tdy-panels">
        <section className="panel">
          <h3 className="panel__title">آخر الدروس</h3>
          {bundle.recentTasks.length === 0 ? (
            <div className="panel__empty">
              <p className="panel__empty-title">لسه مفيش دروس</p>
              <p className="panel__empty-body">أول درس هيظهر هنا أول ما تبدأ.</p>
            </div>
          ) : (
            <div className="tdy-lessons">
              {bundle.recentTasks.map((task) => {
                const ord = bundle.stages.findIndex((s) => s.id === task.stage_id) + 1;
                return (
                  <Link className="tdy-lesson" key={task.id} href={`/app/day/${task.id}`}>
                    <span className={`pill pill--sm ${task.status === "done" ? "pill--teal" : "pill--on"}`}>
                      {STATUS_LABEL[task.status] ?? task.status}
                    </span>
                    <div className="tdy-lesson__body">
                      <span className="tdy-lesson__title">{partLabel(task.day_index, task.title_ar)}</span>
                      <span className="tdy-lesson__meta">
                        {[
                          ord > 0 ? `المرحلة ${ar(ord)}` : "",
                          minutesLabel(task.minutes),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="panel">
          <h3 className="panel__title">خريطة مفاهيمك</h3>
          <div className="panel__map">
            <span className="panel__map-chip">لسه مفيش خريطة للمرحلة دي</span>
          </div>
        </section>
      </div>
    </div>
  );
}
