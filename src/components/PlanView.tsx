import Link from "next/link";
import { ar, nounFor, nouns } from "@/lib/format";

/* One plan view, used by both the stage plan and the course plan: same layout, same
   week strip, same day-by-day list where each day shows its own sessions. */

export type PlanSession = {
  id: string;
  href: string;
  title: string;
  minutes: number;
  status: string;
};

export type PlanDayGroup = {
  key: string;
  dayName: string;
  dateLabel: string;
  count: number;
  minutes: number;
  sessions: PlanSession[];
};

export type PlanViewProps = {
  title: string;
  subtitle: string;
  showTabs?: boolean;
  sideLabel: string;
  sideCount: number;
  pct: number;
  totalLabel: string;
  daysMeta: string;
  afterCard: { title: string; body: string } | null;
  pillLabel: string;
  stats: { daily: number; days: number; lastDate: string | null; lastLabel: string; reminder: string };
  week: { key: string; name: string; minutes: number; isToday: boolean }[];
  dayGroups: PlanDayGroup[];
  planTitle: string;
  planCount: number;
  planCountNoun: "part" | "day";
  /** «عدّل الخطة» — sits beside the plan's name, goes to the page where the daily minutes change */
  editHref?: string | null;
  notice: string;
  foot: { href: string; label: string };
  footSecond?: { href: string; label: string } | null;
  footNote?: string | null;
  backHref: string;
  backLabel: string;
  emptyText: string;
};

export function PlanView({
  title,
  subtitle,
  showTabs = false,
  sideLabel,
  sideCount,
  pct,
  totalLabel,
  daysMeta,
  afterCard,
  pillLabel,
  stats,
  week,
  dayGroups,
  planTitle,
  planCount,
  planCountNoun,
  editHref = null,
  notice,
  foot,
  footSecond = null,
  footNote = null,
  backHref,
  backLabel,
  emptyText,
}: PlanViewProps) {
  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{title}</h1>
        <p className="page-sub">{subtitle}</p>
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
              <h2 className="trk-card__label">{sideLabel}</h2>
              <span className="rdy-plan__count">{countArSide(sideCount, planCountNoun)}</span>
            </div>
            <div className="trk-progress">
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="trk-card__meta">{totalLabel}</p>
            <p className="trk-card__meta">{daysMeta}</p>
          </section>

          {afterCard ? (
            <section className="trk-card">
              <h2 className="trk-card__label">{afterCard.title}</h2>
              <p className="trk-card__body">{afterCard.body}</p>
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
              <span className="pill pill--sm">{pillLabel}</span>
            </div>
            <div className="rdy-stats__grid">
              <div className="rdy-tile">
                <b>{ar(stats.daily)}</b>
                <span>دقيقة في اليوم</span>
              </div>
              <div className="rdy-tile">
                <b>{ar(stats.days)}</b>
                <span>{nounFor(stats.days, nouns.day)}</span>
              </div>
              <div className="rdy-tile">
                <b>{stats.lastDate ?? "—"}</b>
                <span>{stats.lastLabel}</span>
              </div>
              <div className="rdy-tile">
                <b>{stats.reminder}</b>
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
                  <span className="rdy-day__name">{day.name}</span>
                  <span className="rdy-day__min">{`${ar(day.minutes)} د`}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="trk-card">
            <div className="rdy-plan__top">
              <h2 className="trk-card__label">{planTitle}</h2>
              <span className="rdy-plan__tools">
                {editHref ? (
                  <Link className="pill pill--sm" href={editHref}>
                    عدّل الخطة
                  </Link>
                ) : null}
                <span className="pill pill--sm">{countArSide(planCount, planCountNoun)}</span>
              </span>
            </div>
            <div className="rdy-plan">
              {dayGroups.map((group) => (
                <div key={group.key} className="rdy-plan__day">
                  <div className="rdy-plan__date">
                    <span className="rdy-plan__day-name">{group.dayName}</span>
                    {group.dateLabel ? <span className="rdy-plan__date-num">{group.dateLabel}</span> : null}
                    <span className="pill pill--sm">{`${ar(group.count)} · ${ar(group.minutes)} د`}</span>
                  </div>
                  {group.sessions.map((session) => (
                    <Link key={session.id} href={session.href} className="rdy-sess">
                      <span className="rdy-sess__title">
                        {session.title}
                        <span className="rdy-sess__min">{` · ${ar(session.minutes)} د`}</span>
                      </span>
                      <span className={`me-idx__state${session.status === "done" ? " me-idx__state--done" : ""}`}>
                        {session.status === "done" ? "خلص" : "لسه"}
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
              {dayGroups.length ? null : <p className="me-empty">{emptyText}</p>}
            </div>
          </section>

          <div className="notice-strip">
            <span>{notice}</span>
            <span aria-hidden="true">ℹ️</span>
          </div>

          <div className="rdy-foot">
            <Link className="btn btn--primary rdy-go" href={foot.href}>
              {foot.label}
            </Link>
            {footSecond ? (
              <Link className="btn" href={footSecond.href}>
                {footSecond.label}
              </Link>
            ) : (
              <Link className="btn" href={backHref}>
                {backLabel}
              </Link>
            )}
            {footNote ? <span className="rdy-foot__note">{footNote}</span> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function countArSide(n: number, noun: "part" | "day") {
  return noun === "part" ? `${ar(n)} ${nounFor(n, nouns.part)}` : `${ar(n)} ${nounFor(n, nouns.day)}`;
}
