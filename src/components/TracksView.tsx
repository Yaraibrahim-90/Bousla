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

export type CourseCard = { id: string; title: string; meta: string; summary: string | null; cover?: string | null };

export function TracksView({
  cards,
  courses = [],
  tab = "tracks",
  initialQuery = "",
}: {
  cards: TrackCard[];
  courses?: CourseCard[];
  tab?: "tracks" | "courses";
  initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery);
  const shown = cards.filter((c) => !q.trim() || c.name.includes(q.trim()));
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">تقني</h1>
        <p className="page-sub">
          {tab === "courses"
            ? courses.length
              ? `${courses.length === 1 ? "كورس واحد" : courses.length === 2 ? "كورسين" : `${ar(courses.length)} كورسات`} · كورس لوحده من غير مسار كامل`
              : "مفيش كورسات لسه"
            : cards.length
              ? `${cards.length === 1 ? "مسار واحد" : cards.length === 2 ? "مسارين" : `${ar(cards.length)} مسارات`} · اختار اللي يناسبك`
              : "مفيش مسارات"}
        </p>
      </div>

      <div className="filters">
        <div className="filters__pills">
          <Link className={`pill${tab === "tracks" ? " pill--on" : ""}`} href="/app/tracks">
            المسارات
          </Link>
          <Link className={`pill${tab === "courses" ? " pill--on" : ""}`} href="/app/tracks?tab=courses">
            كورسات
          </Link>
        </div>
        <input className="filters__search" placeholder={tab === "courses" ? "ابحث عن كورس..." : "ابحث عن مسار..."} aria-label={tab === "courses" ? "بحث عن كورس" : "بحث عن مسار"} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {tab === "courses" ? (
        courses.length ? (
          <div className="cgrid">
            {courses.map((course) => (
              <article key={course.id} className="ccard">
                <Link href={`/app/course/${course.id}`} className="ccard__cover" aria-label={course.title}>
                  {course.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={course.cover} alt="" />
                  ) : (
                    <span className="ccard__fallback" aria-hidden="true">
                      <span className="ccard__mark">{course.title.slice(0, 1)}</span>
                    </span>
                  )}
                </Link>
                <div className="ccard__body">
                  <h2 className="ccard__name">{course.title}</h2>
                  <p className="ccard__meta">{course.meta}</p>
                  <Link className="btn btn--primary btn--sm" href={`/app/course/${course.id}`}>
                    ابدأ الكورس
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-box">
            <p className="empty-box__title">مفيش كورسات لسه</p>
            <p className="empty-box__body">أول ما نضيف كورس، هتلاقيه هنا لوحده من غير مسار كامل.</p>
          </div>
        )
      ) : cards.length ? (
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
          <p className="empty-box__title">{q.trim() ? "مفيش مسار بالاسم ده" : "مفيش مسارات متاحة لسه"}</p>
          <p className="empty-box__body">أول ما تتضاف مسارات في قاعدة البيانات، هتلاقيها هنا على قد مجالك.</p>
        </div>
      )}

      <div className="suggest">
        <span>مجالك مش موجود؟ اقترحه واحنا نضيفه بمسار كامل.</span>
        <Link className="btn btn--sm" href="/app/suggest">
          اقترح مجال
        </Link>
      </div>
    </>
  );
}
