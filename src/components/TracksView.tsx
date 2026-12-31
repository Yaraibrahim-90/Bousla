"use client";

import { useState } from "react";
import Link from "next/link";
import { ar, countAr, nouns } from "@/lib/format";
import { ICON_BY_NAME, SparkIcon } from "@/components/Icons";

export type TrackCard = {
  id: string;
  slug: string;
  name: string;
  stageCount: number;
  sourceCount: number;
  hours: number;
  stages: { name: string; state: "done" | "now" | "next" }[];
  active: boolean;
  allFree: boolean;
  progress?: number;
  icon?: string | null;
};

export function TracksView({ cards, initialQuery = "" }: { cards: TrackCard[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [filter, setFilter] = useState<"all" | "free">("all");
  const shown = cards.filter((c) => {
    const matchesQuery = !q.trim() || c.name.includes(q.trim());
    const matchesFilter = filter === "all" || c.allFree;
    return matchesQuery && matchesFilter;
  });
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">تقني</h1>
        <p className="page-sub">
          {cards.length
            ? `${cards.length === 1 ? "مسار واحد" : cards.length === 2 ? "مسارين" : `${ar(cards.length)} مسارات`}`
            : "مفيش مسارات"}{" "}
          · اختار اللي يناسبك
        </p>
      </div>

      <div className="filters">
        <div className="filters__pills">
          <button type="button" className={`pill${filter === "all" ? " pill--on" : ""}`} onClick={() => setFilter("all")}>
            كل المسارات
          </button>
          <button type="button" className={`pill${filter === "free" ? " pill--on" : ""}`} onClick={() => setFilter("free")}>
            مجاني
          </button>
        </div>
        <input className="filters__search" placeholder="ابحث عن مسار..." aria-label="بحث عن مسار" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {cards.length ? (
        <div className="tracks">
          {shown.map((t) => (
            <article key={t.id} className={`tcard${t.active ? " tcard--on" : ""}`}>
              {t.active && (t.progress ?? 0) > 0 ? (
                <span className="tcard__progress">
                  <i style={{ height: `${t.progress ?? 0}%` }} />
                </span>
              ) : null}
              <div className="tcard__head">
                <h2 className="tcard__name">{t.name}</h2>
                <p className="tcard__meta">
                  {[countAr(t.stageCount, nouns.stage), t.sourceCount ? countAr(t.sourceCount, nouns.source) : "", t.hours >= 1 ? countAr(t.hours, nouns.hour) : ""].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="tcard__path">
                {t.stages.map((s, i) => (
                  <span key={`${s.name}-${i}`} className={`step step--${s.state}`}>
                    {s.name}
                  </span>
                ))}
              </div>
              <span className="tcard__icon" aria-hidden>
                {(() => {
                  const Icon = ICON_BY_NAME[t.icon ?? "spark"] ?? SparkIcon;
                  return <Icon size={15} />;
                })()}
              </span>
              <Link href={`/app/track?track=${t.slug}`} className={`btn tcard__btn${t.active ? " btn--primary" : ""}`}>
                {t.active
                  ? (() => {
                      const nowOrd = t.stages.findIndex((s) => s.state === "now") + 1;
                      const started = (t.progress ?? 0) > 0 || t.stages.some((s) => s.state === "done");
                      return nowOrd
                        ? `${started ? "كمل" : "ابدأ"} المرحلة ${ar(nowOrd)}`
                        : started
                          ? "كمل المسار"
                          : "ابدأ المسار";
                    })()
                  : "افتح المسار"}
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">{q.trim() ? "مفيش مسار بالاسم ده" : filter === "free" ? "مفيش مسار بمصادر مجانية كلها" : "مفيش مسارات متاحة لسه"}</p>
          <p className="empty-box__body">أول ما تتضاف مسارات في قاعدة البيانات، هتلاقيها هنا على قد مجالك.</p>
        </div>
      )}

      <div className="suggest">
        <span>مجالك مش موجود؟ اقترحه واحنا نضيفه بمسار كامل.</span>
        <button className="btn btn--sm" type="button">
          اقترح مجال
        </button>
      </div>
    </>
  );
}
