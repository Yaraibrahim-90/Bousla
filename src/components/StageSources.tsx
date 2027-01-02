"use client";

import { useState } from "react";
import Link from "next/link";
import { chooseSourceAction } from "@/app/actions/study";
import { ar, countAr, nouns, partLabel, shortMinutes } from "@/lib/format";

export type StageSourceCard = {
  sourceId: string;
  title: string;
  meta: string;
  minutes: number;
  partCount: number;
  videoId: string | null;
  isChosen: boolean;
  parts: { ord: number; title: string; minutes: number | null }[];
};

type Props = {
  /* the id of the thing being started: a stage id or a course id */
  stageId: string;
  cards: StageSourceCard[];
  nextTaskHref: string | null;
  /* the hidden field the action reads the id from */
  idName?: string;
  /* null hides «غيّر المصادر» — a course's source list belongs to whoever built the course */
  changeHref?: string | null;
  hint?: string;
  partsLabel?: string;
  action?: (formData: FormData) => Promise<void>;
};

export function StageSources({
  stageId,
  cards,
  nextTaskHref,
  idName = "stageId",
  changeHref,
  hint = "أو مش عاجبك، اختار مصدر تاني لنفس المرحلة.",
  partsLabel = "أجزاء المرحلة",
  action = chooseSourceAction,
}: Props) {
  const [selected, setSelected] = useState<string>(
    cards.find((card) => card.isChosen)?.sourceId ?? "",
  );
  const current = cards.find((card) => card.sourceId === selected) ?? null;

  return (
    <>
      <div className="stg-srcs">
        {cards.map((card) => {
          const on = card.sourceId === selected;
          return (
            <button
              key={card.sourceId}
              type="button"
              className={`stg-src${on ? " stg-src--on" : ""}`}
              onClick={() => setSelected(card.sourceId)}
              aria-pressed={on}
            >
              {card.videoId ? (
                <img
                  className="stg-src__thumb"
                  src={`https://img.youtube.com/vi/${card.videoId}/hqdefault.jpg`}
                  alt=""
                />
              ) : (
                <span className="stg-src__thumb stg-src__thumb--none">مصدر</span>
              )}
              <span className="stg-src__copy">
                <span className="stg-src__title">{card.title}</span>
                <span className="stg-src__meta">{card.meta}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="stg-actions">
        <span className="stg-actions__hint">{hint}</span>
        <div className="stg-actions__btns">
          {changeHref === null ? null : (
            <Link className="btn" href={changeHref ?? `/app/stage/${stageId}/sources`}>
              غيّر المصادر
            </Link>
          )}
          {nextTaskHref && current?.isChosen ? (
            <Link className="btn btn--primary" href={nextTaskHref}>
              كمل بالمصدر دا
            </Link>
          ) : (
            <form action={action}>
              <input type="hidden" name={idName} value={stageId} />
              <input type="hidden" name="sourceId" value={selected} />
              <button type="submit" className="btn btn--primary" disabled={!selected}>
                كمل بالمصدر دا
              </button>
            </form>
          )}
        </div>
      </div>

      <section className="trk-card stg-parts">
        <div className="stg-parts__head">
          <h2 className="trk-card__label">{partsLabel}</h2>
          {current && current.partCount > 0 ? (
            <span className="pill pill--sm">{countAr(current.partCount, nouns.part)}</span>
          ) : null}
        </div>
        {current && current.parts.length > 0 ? (
          <div className="stg-parts__list">
            {current.parts.slice(0, 6).map((part) => (
              <div className="stg-parts__row" key={`${current.sourceId}-${part.ord}`}>
                <span className="stg-parts__box" />
                <span className="stg-parts__title">{partLabel(part.ord, part.title)}</span>
              </div>
            ))}
            {current.parts.length > 6 ? (
              <div className="stg-parts__more">{`+ ${countAr(current.parts.length - 6, nouns.part)} بعد كده`}</div>
            ) : null}
          </div>
        ) : (
          <p className="trk-card__body">المصدر ده مش متقسّم لأجزاء — بتذاكر منه على طول.</p>
        )}
      </section>
    </>
  );
}
