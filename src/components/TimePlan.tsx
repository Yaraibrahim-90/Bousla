"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { saveTimeAction } from "@/app/actions/study";
import { ar, countAr, nouns, studyDaysFor, WEEK_LETTERS, WEEK_ORDER } from "@/lib/format";
import { buildPlan } from "@/lib/plan";

type Part = { id: string; ord: number; title: string; minutes: number | null };

type Props = {
  /* the thing being timed: a stage or a course */
  stageId: string;
  idName?: string;
  action?: (formData: FormData) => Promise<void>;
  backHref?: string;
  subject?: "stage" | "course";
  stageOrd: number;
  stageName: string;
  trackName: string;
  sourceTitle: string | null;
  stageMinutes?: number;
  initialMinutes: number;
  initialDays: number;
  initialPicked?: number[];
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
  idName = "stageId",
  action = saveTimeAction,
  backHref,
  subject = "stage",
  stageOrd,
  stageName,
  trackName,
  sourceTitle,
  stageMinutes = 0,
  initialMinutes,
  initialDays,
  initialPicked,
  parts,
}: Props) {
  const [minutes, setMinutes] = useState(
    MINUTE_OPTIONS.some((option) => option.value === initialMinutes) ? initialMinutes : 30,
  );
  /* the weekdays she keeps on, as she saved them last time; every weekday on for a first visit */
  const [picked, setPicked] = useState<number[]>(
    initialPicked && initialPicked.length ? initialPicked : WEEK_ORDER,
  );
  /* the plan paces by how many days she keeps on */
  const days = Math.max(1, picked.length);
  const toggleDay = (weekday: number) =>
    setPicked((current) =>
      current.includes(weekday) ? current.filter((d) => d !== weekday) : [...current, weekday],
    );

  const totalPartMinutes =
    parts.reduce((sum, part) => sum + (part.minutes ?? 0), 0) || stageMinutes;
  /* the stage takes as many study days as the material needs, then as many weeks as her chosen days allow */
  const studyDays = totalPartMinutes && minutes ? Math.ceil(totalPartMinutes / minutes) : 0;
  const weeks = studyDays && days ? Math.ceil(studyDays / days) : 0;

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
      </header>

      <div className="wiz__body">
        <h1 className="wiz__title">وقتك في اليوم قد إيه؟</h1>
        <p className="wiz__sub">
          {subject === "course"
            ? "على أساسه بنقسم الكورس لأيام. تقدر تغيّره أي وقت."
            : "على أساسه بنقسم المرحلة لدروس. تقدر تغيّره أي وقت."}
        </p>

        <form action={action} className="wiz__form">
          <input type="hidden" name={idName} value={stageId} />
          <input type="hidden" name="minutes" value={minutes} />
          <input type="hidden" name="days" value={days} />
          <input type="hidden" name="study_days" value={picked.join(",")} />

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
                  className={`wiz-day${picked.includes(WEEK_ORDER[index]) ? " is-on" : ""}`}
                  onClick={() => toggleDay(WEEK_ORDER[index])}
                  aria-label={countAr(index + 1, nouns.day)}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          {weeks > 0 ? (
            <p className="wiz__summary">
              {`${countAr(minutes, nouns.minute)} × ${countAr(days, nouns.day)}، ${subject === "course" ? "الكورس" : "المرحلة"} بياخد حوالي ${countAr(weeks, nouns.week)}.`}
            </p>
          ) : null}

          <footer className="wiz__foot">
            <Link className="wiz__back" href={backHref ?? `/app/stage/${stageId}`}>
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
