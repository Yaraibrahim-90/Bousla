"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { saveTimeAction } from "@/app/actions/study";
import { ar, countAr, nouns, studyDaysFor, WEEK_LETTERS, WEEK_ORDER } from "@/lib/format";
import { buildPlan } from "@/lib/plan";

type Part = { id: string; ord: number; title: string; minutes: number | null };

type Props = {
  stageId: string;
  stageOrd: number;
  stageName: string;
  trackName: string;
  sourceTitle: string | null;
  stageMinutes?: number;
  initialMinutes: number;
  initialDays: number;
  parts: Part[];
};

const MINUTE_OPTIONS = [
  { value: 10, label: "١٠", sub: "خفيف" },
  { value: 30, label: "٣٠", sub: "معقول" },
  { value: 60, label: "٦٠", sub: "جدّي" },
  { value: 120, label: "١٢٠", sub: "مكثّف" },
];

export function TimePlan({
  stageId,
  stageOrd,
  stageName,
  trackName,
  sourceTitle,
  stageMinutes = 0,
  initialMinutes,
  initialDays,
  parts,
}: Props) {
  const [minutes, setMinutes] = useState(
    MINUTE_OPTIONS.some((option) => option.value === initialMinutes) ? initialMinutes : 30,
  );
  const [days, setDays] = useState(initialDays || 5);

  const totalPartMinutes =
    parts.reduce((sum, part) => sum + (part.minutes ?? 0), 0) || stageMinutes;
  const weeks = totalPartMinutes && minutes ? Math.ceil(totalPartMinutes / (minutes * 7)) : 0;

  const plan = useMemo(
    () => buildPlan({ parts, dailyMinutes: minutes, daysPerWeek: days, startDate: new Date() }),
    [parts, minutes, days],
  );

  return (
    <div className="wiz">
      <header className="wiz__head">
        <Link href="/app" className="wiz__brand">
          <img src="/icons/logo-mascot.png" width={22} height={27} alt="" />
          بوصلـة
        </Link>
        <div className="wiz__steps">
          <span className="wiz__step is-done">١ بياناتك ✓</span>
          <span className="wiz__step is-done">٢ مجالك ✓</span>
          <span className="wiz__step is-on">٣ وقتك</span>
        </div>
      </header>

      <div className="wiz__body">
        <h1 className="wiz__title">وقتك في اليوم قد إيه؟</h1>
        <p className="wiz__sub">على أساسه بنقسم المرحلة لدروس. تقدر تغيّره أي وقت.</p>

        <form action={saveTimeAction} className="wiz__form">
          <input type="hidden" name="stageId" value={stageId} />
          <input type="hidden" name="minutes" value={minutes} />
          <input type="hidden" name="days" value={days} />

          <div className="wiz__opts">
            {MINUTE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`wiz-opt${minutes === option.value ? " is-on" : ""}`}
                onClick={() => setMinutes(option.value)}
              >
                <span className="wiz-opt__num">{option.label}</span>
                <span className="wiz-opt__sub">دقيقة · {option.sub}</span>
              </button>
            ))}
          </div>

          <div className="wiz__days">
            <span className="wiz__days-label">الأيام اللي بتذاكر فيها</span>
            <div className="wiz__circles">
              {WEEK_LETTERS.map((letter, index) => (
                <button
                  key={letter}
                  type="button"
                  className={`wiz-day${studyDaysFor(days).includes(WEEK_ORDER[index]) ? " is-on" : ""}`}
                  onClick={() => setDays(index + 1)}
                  aria-label={countAr(index + 1, nouns.day)}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          {weeks > 0 ? (
            <p className="wiz__summary">
              {`${countAr(minutes, nouns.minute)} × ${countAr(7, nouns.day)}، المرحلة بتاخد حوالي ${countAr(weeks, nouns.week)}.`}
            </p>
          ) : null}

          <footer className="wiz__foot">
            <Link className="wiz__back" href={`/app/stage/${stageId}`}>
              رجوع
            </Link>
            <button type="submit" className="btn btn--primary wiz__go">
              جّهز خطتي
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
