"use client";

import { useState } from "react";
import { ar } from "@/lib/format";

type DoneDay = { day: number; note: string | null };

/* the day grid stays put; tapping a filled day swaps the line under it, no new screen */
export function ChallengeDays({ days, done, todayIndex }: { days: number; done: DoneDay[]; todayIndex: number }) {
  const [selected, setSelected] = useState<number | null>(done.length ? done[0].day : null);
  const current = done.find((row) => row.day === selected) ?? null;

  return (
    <>
      <div className="cmt-days">
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const filled = done.some((row) => row.day === day);
          const state = filled ? " is-done" : day === todayIndex ? " is-today" : "";
          if (!filled) {
            return (
              <span className={`cmt-day${state}`} key={day}>
                {ar(day)}
              </span>
            );
          }
          return (
            <button
              type="button"
              className={`cmt-day${state}${selected === day ? " is-sel" : ""}`}
              key={day}
              onClick={() => setSelected(day)}
            >
              {ar(day)}
            </button>
          );
        })}
      </div>
      {current ? (
        <div className="daylog">
          <div className="daylog__row">
            <span className="daylog__day">{`يوم ${ar(current.day)}`}</span>
            <span className="daylog__note">{current.note || "من غير ملاحظة"}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
