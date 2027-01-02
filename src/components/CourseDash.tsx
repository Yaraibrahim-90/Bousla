import Link from "next/link";
import { ar, countAr, nouns, shortDateLabel, weekdayName } from "@/lib/format";

/* the old مساري dashboard, scoped to one course: same boxes, same cards, same language */
export function CourseDash({
  courseId,
  courseTitle,
  days,
  doneDays,
  doneMinutes,
  nextDay,
  lastDay,
  daily,
  weekDays,
  recent,
  backHref,
}: {
  courseId: string;
  courseTitle: string;
  days: number;
  doneDays: number;
  doneMinutes: number;
  nextDay: number | null;
  lastDay: string | null;
  daily: number;
  weekDays: { key: string; name: string; minutes: number }[];
  recent: { id: string; date: string; title: string; minutes: number }[];
  backHref: string;
}) {
  const pct = days ? Math.round((doneDays / days) * 100) : 0;
  const weekMax = Math.max(...weekDays.map((d) => d.minutes), 0);
  const weekAvg = weekDays.some((d) => d.minutes > 0)
    ? Math.round(weekDays.reduce((sum, d) => sum + d.minutes, 0) / 7)
    : 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">تقدّمي</h1>
        <p className="page-sub">{`كورس ${courseTitle}`}</p>
      </div>

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--teal">
            <h2 className="trk-card__label">الهدف الجاي</h2>
            <p className="trk-card__big">{nextDay ? `تكمل يوم ${ar(nextDay)}` : "الكورس كله خلص"}</p>
            <div className="trk-progress">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="trk-card__meta">
              {nextDay
                ? `فاضل ${countAr(Math.max(0, days - doneDays), nouns.day)}${lastDay ? ` · قبل ${shortDateLabel(lastDay)}` : ""} · بمعدل ${countAr(daily, nouns.minute)} في اليوم`
                : "كل أيام الكورس خلصت — أسئلته ومشروعه مفتوحين."}
            </p>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">إعدادات التعلم</h2>
            <div className="trk-time">
              <div className="trk-time__row">
                <span>وقت في اليوم</span>
                <b>{countAr(daily, nouns.minute)}</b>
              </div>
              <div className="trk-time__row">
                <span>أيام الكورس</span>
                <b>{countAr(days, nouns.day)}</b>
              </div>
            </div>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">الكورس</h2>
            <div className="trk-time">
              <div className="trk-time__row">
                <span>الخطة</span>
                <b>
                  <Link href={`/app/course/${courseId}/plan`}>افتحها</Link>
                </b>
              </div>
              <div className="trk-time__row">
                <span>رجوع</span>
                <b>
                  <Link href={backHref}>مساري</Link>
                </b>
              </div>
            </div>
          </section>
        </div>

        <div className="me-main">
          <div className="me-stats">
            <div className="me-stat">
              <span className="me-stat__num">{doneDays ? ar(doneDays) : "لسه"}</span>
              <span className="me-stat__label">يوم خلصته</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{doneMinutes ? ar(Math.round((doneMinutes / 60) * 10) / 10) : "لسه"}</span>
              <span className="me-stat__label">ساعات تعلم</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">لسه</span>
              <span className="me-stat__label">أسئلة صح</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{`٪${ar(pct)}`}</span>
              <span className="me-stat__label">تقدّم الكورس</span>
            </div>
          </div>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">وقتك آخر أسبوع</h2>
              {weekAvg ? <span className="pill pill--sm">{`المتوسط ${countAr(weekAvg, nouns.minute)}`}</span> : null}
            </div>
            {weekMax ? (
              <div className="me-chart">
                {weekDays.map((day) => (
                  <div className="me-chart__col" key={day.key}>
                    <span
                      className={`me-chart__bar${day.minutes === weekMax ? " me-chart__bar--on" : ""}`}
                      style={{ height: `${Math.max(6, Math.round((day.minutes / weekMax) * 90))}%` }}
                    />
                    <span className="me-chart__day">{day.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">لسه مفيش وقت متسجل. أول يوم تخلصه هيظهر هنا.</p>
            )}
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">آخر نشاط</h2>
            </div>
            {recent.length ? (
              <div className="me-feed">
                {recent.map((row) => (
                  <div className="me-feed__row" key={row.id}>
                    <span className="me-feed__date">{row.date}</span>
                    <span className="me-feed__title">{row.title}</span>
                    <span className="pill pill--teal pill--sm">{countAr(row.minutes, nouns.minute)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">مفيش نشاط لسه. ابدأ أول يوم من خطة الكورس.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
