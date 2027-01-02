import { addDays, ar, isoDate, studyDaysFor } from "./format";
import type { SourcePartRow } from "./types";

export type PlannedTask = {
  source_part_id: string | null;
  title_ar: string;
  minutes: number;
  day_index: number;
  scheduled_for: string;
};

const FALLBACK_PART_MINUTES = 20;

type BuildArgs = {
  parts: { id: string | null; ord: number; title: string; minutes: number | null }[];
  dailyMinutes: number;
  daysPerWeek: number;
  startDate: Date;
  /** day_index the plan continues from (keeps done tasks intact) */
  firstDayIndex?: number;
  /** minutes of the source the student already finished, so the clock ranges continue */
  startOffsetMinutes?: number;
};

/**
 * Splits every part of the chosen source into chunks that fit the student's
 * daily minutes, then spreads the chunks over their study days.
 */
export function buildPlan({
  parts,
  dailyMinutes,
  daysPerWeek,
  startDate,
  firstDayIndex = 1,
  startOffsetMinutes = 0,
}: BuildArgs): PlannedTask[] {
  /* her rule: one part a day, and the part is exactly the minutes she picked.
     The source is re-cut into slices of that size — 2 hours a day is one 2-hour
     part, 30 minutes a day is one 30-minute part. Day count = total ÷ picked. */
  const daily = Math.max(5, Math.round(dailyMinutes || 30));
  const studyDays = studyDaysFor(daysPerWeek || 5);
  const ordered = [...parts].sort((a, b) => a.ord - b.ord);
  const lengths = ordered.map((part) => Math.max(1, Math.round(part.minutes ?? FALLBACK_PART_MINUTES)));
  const total = lengths.reduce((sum, minutes) => sum + minutes, 0);
  if (!total) return [];

  const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const tasks: PlannedTask[] = [];
  let dayIndex = firstDayIndex;
  let cursor = new Date(startDate.getTime());
  let consumed = Math.max(0, Math.min(total, Math.round(startOffsetMinutes)));

  while (consumed < total) {
    const slice = Math.min(daily, total - consumed);
    /* which stored part this slice starts inside — the day links to it */
    let acc = 0;
    let partId: string | null = null;
    for (let i = 0; i < ordered.length; i += 1) {
      if (consumed < acc + lengths[i]) {
        partId = ordered[i].id;
        break;
      }
      acc += lengths[i];
    }

    let guard = 0;
    while (!studyDays.includes(cursor.getDay()) && guard < 14) {
      cursor = addDays(cursor, 1);
      guard += 1;
    }

    tasks.push({
      source_part_id: partId,
      title_ar: `الجزء ${ar(dayIndex)} · من ${ar(clock(consumed))} إلى ${ar(clock(consumed + slice))}`,
      minutes: slice,
      day_index: dayIndex,
      scheduled_for: isoDate(cursor),
    });

    consumed += slice;
    dayIndex += 1;
    cursor = addDays(cursor, 1);
  }

  return tasks;
}

/** how many days the plan needs, from a part list and daily minutes */
export function planDayCount(parts: Pick<SourcePartRow, "minutes">[], dailyMinutes: number): number {
  const daily = Math.max(5, Math.round(dailyMinutes || 30));
  const total = parts.reduce((sum, p) => sum + Math.max(1, p.minutes ?? FALLBACK_PART_MINUTES), 0);
  return Math.max(1, Math.ceil(total / daily));
}

/**
 * Her rule: a day that is not finished takes the next free date counting from today,
 * with no gaps, and the plan's last day is always the last row's date.
 * Done days keep the date they were done on.
 */
export function slideOpenDays(
  days: { key: string; scheduledFor: string | null; done: boolean }[],
  todayIso: string,
): { key: string; scheduledFor: string }[] {
  const out: { key: string; scheduledFor: string }[] = [];
  const used = new Set<string>();
  /* a date a finished day already owns is not free for the next open day */
  for (const day of days) {
    if (day.done && day.scheduledFor) used.add(day.scheduledFor);
  }
  let cursor = todayIso;
  const nextFree = () => {
    let guard = 0;
    while (used.has(cursor) && guard < 400) {
      cursor = isoDate(addDays(new Date(`${cursor}T00:00:00`), 1));
      guard += 1;
    }
    return cursor;
  };
  for (const day of days) {
    if (day.done && day.scheduledFor) {
      out.push({ key: day.key, scheduledFor: day.scheduledFor });
      continue;
    }
    const date = nextFree();
    out.push({ key: day.key, scheduledFor: date });
    used.add(date);
    cursor = isoDate(addDays(new Date(`${date}T00:00:00`), 1));
  }
  return out;
}
