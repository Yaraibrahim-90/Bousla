"use client";

import Link from "next/link";
import { useState } from "react";
import { ar, countAr, isoDate, nouns, shortDateLabel } from "@/lib/format";

/* «عدّل الخطة» — one small screen: the daily minutes, a live line that recomputes as she picks,
   and حفظ/إلغاء. Saving keeps the days she already finished exactly as they are. */
export function PlanEdit({
  stageId,
  stageLabel,
  backHref,
  currentMinutes,
  daysPerWeek,
  totalMinutes,
  doneDays,
  doneMinutes,
  action,
}: {
  stageId: string;
  stageLabel: string;
  backHref: string;
  currentMinutes: number;
  daysPerWeek: number;
  totalMinutes: number;
  doneDays: number;
  doneMinutes: number;
  action: (formData: FormData) => Promise<void>;
}) {
  const [minutes, setMinutes] = useState(currentMinutes);
  /* one number drives both: the remaining minutes divided by the picked day, rounded up,
     and the last day is that same number of days counted from today. */
  const remaining = Math.max(0, totalMinutes - doneMinutes);
  const openDays = Math.max(1, Math.ceil(remaining / Math.max(5, minutes)));
  const lastDay = isoDate(new Date(Date.now() + (openDays - 1) * 86400000));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">عدّل الخطة</h1>
        <p className="page-sub">{stageLabel}</p>
      </div>

      <section className="trk-card" style={{ maxWidth: 620 }}>
        <h2 className="trk-card__label">وقتك في اليوم</h2>
        <div className="pe-chips">
          {[30, 60, 120].map((value) => (
            <button
              key={value}
              type="button"
              className={`pe-chip${minutes === value ? " is-on" : ""}`}
              onClick={() => setMinutes(value)}
            >
              {`${ar(value)} دقيقة`}
            </button>
          ))}
        </div>
        <input
          className="pe-range"
          type="range"
          min={10}
          max={180}
          step={5}
          value={minutes}
          onChange={(event) => setMinutes(Number(event.target.value))}
          aria-label="دقايق في اليوم"
        />
        <p className="pe-value">{`${ar(minutes)} دقيقة في اليوم`}</p>

        <p className="pe-live">
          {`بكده هيخلص في ${countAr(openDays, nouns.day)} · آخر يوم ${shortDateLabel(lastDay)}`}
        </p>

        <form action={action} className="pe-actions">
          <input type="hidden" name="stageId" value={stageId} />
          <input type="hidden" name="minutes" value={minutes} />
          <input type="hidden" name="days" value={daysPerWeek} />
          <button className="btn btn--primary" type="submit">
            حفظ
          </button>
          <Link className="btn" href={backHref}>
            إلغاء
          </Link>
        </form>
      </section>
    </div>
  );
}
