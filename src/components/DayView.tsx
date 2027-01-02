import Link from "next/link";
import type { ReactNode } from "react";
import { PlayIcon } from "@/components/Icons";


/* One lesson screen for both a stage day and a course day: same header, same crumb
   chips, same parts index down the side, same player and the same three buttons. */

export type DayCrumb = { label: string; href: string };
export type DayIndexRow = {
  id: string;
  href: string;
  num: string;
  title: string;
  minutes: string;
  isNow: boolean;
  isDone: boolean;
};

export type DayViewProps = {
  headSub: string;
  crumbs: DayCrumb[];
  indexCount: string;
  indexRows: DayIndexRow[];
  today: { big: string; note: string } | null;
  player: {
    videoId: string | null;
    startSeconds: number;
    endSeconds: number;
    emptyNote: string;
    captionTitle: string;
    captionTime: string;
  };
  actions: {
    sourceUrl: string | null;
    nextHref: string;
    nextLabel?: string;
    done: boolean;
    doneLabel: string;
    complete: ReactNode;
  };
  quizNote: string | null;
};

export function DayView({
  headSub,
  crumbs,
  indexCount,
  indexRows,
  today,
  player,
  actions,
  quizNote,
}: DayViewProps) {
  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الدرس</h1>
        <p className="page-sub">{headSub}</p>
      </div>

      <div className="crmb">
        {crumbs.map((crumb, index) => (
          <Link className="crmb__item" key={`${crumb.label}-${index}`} href={crumb.href}>
            {crumb.label}
          </Link>
        ))}
      </div>

      <div className="trk">
        <div className="trk__side">
          {indexRows.length ? (
            <section className="trk-card">
              <div className="rdy-plan__head">
                <h2 className="trk-card__label">فهرس الأجزاء</h2>
                <span className="rdy-plan__count" dir="ltr">
                  {indexCount}
                </span>
              </div>
              <div className="lsn-idx">
                {indexRows.map((row) => (
                  <Link
                    key={row.id}
                    href={row.href}
                    className={`lsn-idx__row${row.isNow ? " is-now" : ""}${row.isDone ? " is-done" : ""}`}
                  >
                    <span className="lsn-idx__num">{row.num}</span>
                    <span className="lsn-idx__title">{row.title}</span>
                    <span className="lsn-idx__min">{row.minutes}</span>
                  </Link>
                ))}
              </div>
              <p className="trk-card__meta">دوس على أي جزء تفتحه.</p>
            </section>
          ) : null}

          {today ? (
            <section className="trk-card trk-card--peach">
              <h2 className="trk-card__label">وقت النهاردة</h2>
              <p className="trk-card__big">{today.big}</p>
              <p className="trk-card__meta">{today.note}</p>
            </section>
          ) : null}
        </div>

        <div className="stg">
          <section className="player">
            {player.videoId ? (
              <iframe
                className="player__frame"
                src={`https://www.youtube-nocookie.com/embed/${player.videoId}?start=${Math.max(0, Math.floor(player.startSeconds))}${
                  player.endSeconds > player.startSeconds ? `&end=${Math.floor(player.endSeconds)}` : ""
                }`}
                title={player.captionTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="player__frame player__frame--empty">
                <span className="player__play">
                  <PlayIcon size={20} />
                </span>
                <p className="player__note">{player.emptyNote}</p>
              </div>
            )}
            <div className="player__caption">
              <span className="player__title">{player.captionTitle}</span>
              <span className="player__time">{player.captionTime}</span>
            </div>
          </section>

          <div className="plr-actions">
            <div className="plr-actions__btns">
              {actions.sourceUrl ? (
                <Link
                  className="btn"
                  href={
                    player.startSeconds > 0
                      ? `${actions.sourceUrl}${actions.sourceUrl.includes("?") ? "&" : "?"}t=${Math.floor(player.startSeconds)}s`
                      : actions.sourceUrl
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  افتح المصدر
                </Link>
              ) : null}
              <Link className="btn" href={actions.nextHref}>
                {actions.nextLabel ?? "اللي بعده"}
              </Link>
              {actions.done ? (
                <span className="btn" aria-disabled>
                  {actions.doneLabel}
                </span>
              ) : (
                actions.complete
              )}
            </div>
          </div>

          {quizNote ? <p className="trk-card__meta">{quizNote}</p> : null}
        </div>
      </div>
    </div>
  );
}
