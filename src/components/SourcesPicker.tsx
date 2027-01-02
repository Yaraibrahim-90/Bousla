"use client";

import { useState } from "react";
import Link from "next/link";
import { chooseSourceAction } from "@/app/actions/study";
import { PlayIcon, CheckIcon } from "@/components/Icons";
import { ar, countAr, nouns, partLabel, shortMinutes } from "@/lib/format";

export type SourceOption = {
  sourceId: string;
  title: string;
  meta: string;
  isDefault: boolean;
  type: string;
  lang: string;
  isFree: boolean;
  level: string | null;
  minutes: number;
  partCount: number;
  parts: { title: string; minutes: number | null }[];
  videoId: string | null;
  description: string | null;
  provider: string | null;
};

type Props = {
  stageId: string;
  stageOrd: number;
  stageName: string;
  trackName: string;
  why: string | null;
  /* a course uses the same picker: its own id field, action, labels and back link */
  idName?: string;
  action?: (formData: FormData) => Promise<void>;
  kind?: "stage" | "course";
  backHref?: string;
  dailyMinutes: number;
  sources: SourceOption[];
};

type Filter = "all" | "video" | "book" | "ar" | "free";

function isVideo(type: string) {
  return type === "video" || type === "video_playlist";
}

function typeLabel(type: string) {
  if (isVideo(type)) return "يوتيوب";
  if (type === "course") return "كورس";
  if (type === "book") return "كتاب";
  if (type === "article") return "مقال";
  return "مصدر";
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "video", label: "فيديو" },
  { key: "book", label: "كتاب" },
  { key: "ar", label: "بالعربي" },
  { key: "free", label: "مجاني" },
];

export function SourcesPicker({
  stageId,
  stageOrd,
  stageName,
  trackName,
  why,
  idName = "stageId",
  action = chooseSourceAction,
  kind = "stage",
  backHref,
  dailyMinutes,
  sources,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<string>(
    sources.find((source) => source.isDefault)?.sourceId ?? sources[0]?.sourceId ?? "",
  );

  const visible = sources.filter((source) => {
    if (filter === "free") return source.isFree;
    if (filter === "ar") return source.lang === "ar";
    if (filter === "video") return source.type === "video" || source.type === "video_playlist";
    if (filter === "book") return source.type === "book";
    return true;
  });

  const selected = sources.find((s) => s.sourceId === picked) ?? null;
  const blocked = !selected || (selected.partCount === 0 && selected.minutes === 0);
  const freeCount = sources.filter((s) => s.isFree).length;
  const arabicCount = sources.filter((s) => s.lang === "ar").length;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">{kind === "course" ? "مصادر الكورس" : `مصادر المرحلة ${ar(stageOrd)}`}</h1>
        <p className="page-sub">{`${trackName} · ${kind === "course" ? "اختار مصدر تاني للكورس" : "اختار مصدر تاني للمرحلة"}`}</p>
      </div>

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--teal">
            <h2 className="trk-card__label">{kind === "course" ? "الكورس محتاج" : `المرحلة ${ar(stageOrd)} محتاجة`}</h2>
            {why ? <p className="trk-card__body">{why}</p> : null}
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">بعد ما تختار</h2>
            <p className="trk-card__body">
              {`هتحدد وقتك في اليوم، والخطة بتتظبط على المصدر الجديد. معدلك الحالي ${ar(dailyMinutes)} دقيقة في اليوم.`}
            </p>
          </section>

          {arabicCount <= 1 ? (
            <section className="trk-card trk-card--dashed">
              <p className="trk-card__body">
                {kind === "course"
                  ? "الكورس ده ملاقاش مصدر عربي كامل غير واحد. لو مش عاجبك أي مصدر، اقترح واحد وحدده."
                  : "المرحلة دي ملاقاش مصدر عربي كامل غير واحد. لو مش عاجبك أي مصدر، اقترح واحد وحدده."}
              </p>
            </section>
          ) : null}
        </div>

        <div className="srcs">
          <div className="srcs__bar">
            <div className="srcs__pills">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`pill${filter === item.key ? " pill--on" : ""}`}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="srcs__count">
              {countAr(sources.length, nouns.source)} {kind === "course" ? "للكورس" : "للمرحلة"} ·{" "}
              {ar(freeCount)} مجانية
            </span>
          </div>

          <form action={action} className="srcs__list">
            <input type="hidden" name={idName} value={stageId} />
            <input type="hidden" name="sourceId" value={picked} />

            {visible.length === 0 ? (
              <div className="empty-box">
                <p className="empty-box__title">مفيش مصدر بالفلتر ده</p>
                <p className="empty-box__body">جرّب «الكل».</p>
              </div>
            ) : null}

            {visible.map((source) => {
              const on = picked === source.sourceId;
              const isOpen = open === source.sourceId;
              return (
                <div key={source.sourceId} className="src-item">
                  <div className={`src-row${on ? " src-row--on" : ""}${isOpen ? " src-row--open" : ""}`}>
                    <button
                      type="button"
                      className="src-row__pick"
                      onClick={() => setPicked(source.sourceId)}
                      aria-label={`اختار ${source.title}`}
                    >
                      <span className="src-thumb">
                        {isVideo(source.type) ? <PlayIcon size={13} /> : null}
                        <span className="src-thumb__kind">{typeLabel(source.type)}</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      className="src-row__body"
                      onClick={() => setOpen(isOpen ? null : source.sourceId)}
                      aria-expanded={isOpen}
                    >
                      <h3 className="src-row__title">{source.title}</h3>
                      <p className="src-row__meta">{source.meta}</p>
                      {source.partCount === 0 && source.minutes === 0 ? (
                        <p className="src-row__warn">مدة المصدر مش معروفة.</p>
                      ) : null}
                      <span className="src-row__more">{isOpen ? "اقفل" : "التفاصيل"}</span>
                    </button>

                    {on ? (
                      <span className="pill pill--teal src-row__state src-row__state--current">
                        <CheckIcon size={10} /> المصدر الحالي
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn--primary btn--sm src-row__state"
                        onClick={() => setPicked(source.sourceId)}
                      >
                        اختار
                      </button>
                    )}
                  </div>

                  {isOpen ? (
                    <div className="src-panel">
                      {source.videoId ? (
                        <img
                          className="src-panel__thumb"
                          src={`https://img.youtube.com/vi/${source.videoId}/hqdefault.jpg`}
                          alt=""
                        />
                      ) : (
                        <span className="src-panel__thumb src-panel__thumb--none">
                          {typeLabel(source.type)}
                        </span>
                      )}

                      <div className="src-panel__body">
                        <h4 className="src-panel__title">هتتعلمي إيه</h4>
                        {source.description ? (
                          <p className="src-panel__text">{source.description}</p>
                        ) : (
                          <p className="src-panel__empty">مفيش وصف مكتوب للمصدر دا لسه.</p>
                        )}

                        <h4 className="src-panel__title">الدروس</h4>
                        {source.parts.length === 0 ? (
                          <p className="src-panel__empty">
                            {source.minutes > 0
                              ? "بنقسّمه على وقتك وقت ما تجهّز الخطة."
                              : "مدة المصدر مش معروفة."}
                          </p>
                        ) : (
                          <ol className="src-panel__list">
                            {source.parts.map((part, index) => (
                              <li key={`${source.sourceId}-${index}`}>
                                <span>{partLabel(index + 1, part.title)}</span>
                                <b>{part.minutes ? shortMinutes(part.minutes) : "—"}</b>
                              </li>
                            ))}
                          </ol>
                        )}
                        <Link
                          className="btn btn--sm"
                          href={kind === "course" ? `/app/course/${stageId}/sources` : `/app/stage/${stageId}/inside?source=${source.sourceId}`}
                        >
                          شوف إيه اللي جواه
                        </Link>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}

            {blocked ? (
              <p className="srcs__blocked">
                {selected
                  ? "مدة المصدر مش معروفة، فمش هينفع نبني عليها خطة."
                  : "اختار مصدر الأول عشان نجهّز خطتك."}
              </p>
            ) : null}
            <button type="submit" className="btn btn--primary srcs__go" disabled={blocked}>
              كمّل بالمصدر دا
            </button>
            <p className="quiz-back">
              <Link href={backHref ?? `/app/stage/${stageId}`}>{kind === "course" ? "رجوع للكورس" : "رجوع للمرحلة"}</Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
}
