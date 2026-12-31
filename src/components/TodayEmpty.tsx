import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { QUESTIONS } from "@/content/onboarding";
import { ar, countAr } from "@/lib/format";

/* النهاردة in its empty state: no plan, no track yet. */
export function TodayEmpty({ name, email }: { name: string; email: string }) {
  return (
    <div className="shell">
      <Sidebar
        name={name}
        email={email}
        doneStages={0}
        totalStages={0}
        trackName={null}
        streak={{ days: 0, dots: [false, false, false, false, false, false, false] }}
        stageLabel={null}
      />
      <main className="shell__main">
        <div className="topbar topbar--today">
          <span className="today-chip">لسه مختارش مسار</span>
          <div className="topbar__btns">
            <button className="round-btn round-btn--info" type="button" aria-label="معلومات" />
            <button className="round-btn round-btn--bell" type="button" aria-label="التنبيهات" />
          </div>
        </div>

        <div className="today-head">
          <h1 className="page-title">النهاردة</h1>
          <p className="today-none">لسه مفيش خطة</p>
        </div>

        <section className="today-hero">
          <div className="today-hero__copy">
            <span className="today-hero__kicker">لسه مفيش خطة</span>
            <h2 className="today-hero__title">اختار مجالك الأول</h2>
            <p className="today-hero__body">اختار مجالك أو مسارك، وإحنا نجهزلك خطة يوم بيوم على وقتك.</p>
          </div>
          <div className="today-hero__actions">
            <Link href="/app/tracks" className="btn btn--primary">اختار مجالك</Link>
            <Link href="/onboarding/q/1" className="btn">{`${ar(QUESTIONS.length)} أسئلة ونرشحلك`}</Link>
          </div>
        </section>

        <div className="today-stats">
          <div className="stat-card"><span className="stat-card__num">{ar(0)} دقيقة</span><span className="stat-card__label">وفق النهاردة</span></div>
          <div className="stat-card stat-card--on"><span className="stat-card__num">{ar(0)} درس</span><span className="stat-card__label">خلصتهم</span></div>
          <div className="stat-card"><span className="stat-card__num">{ar(0)} كلمة</span><span className="stat-card__label">مراجعة</span></div>
        </div>

        <div className="today-panels">
          <section className="panel">
            <h3 className="panel__title">آخر الدروس</h3>
            <div className="panel__empty">
              <p className="panel__empty-title">لسه مفيش دروس</p>
              <p className="panel__empty-body">أول درس هيظهر هنا أول ما تبدأ.</p>
            </div>
          </section>
          <section className="panel">
            <h3 className="panel__title">خريطة مفاهيمك</h3>
            <div className="panel__map">
              <span className="panel__map-chip">هتترسم لما تبدأ</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
