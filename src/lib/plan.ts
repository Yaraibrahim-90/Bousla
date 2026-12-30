import { addDays, isoDate, studyDaysFor } from "./format";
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
}: BuildArgs): PlannedTask[] {
  const daily = Math.max(5, Math.round(dailyMinutes || 30));
  const studyDays = studyDaysFor(daysPerWeek || 5);
  const ordered = [...parts].sort((a, b) => a.ord - b.ord);

  const chunks: { partId: string | null; title: string; minutes: number; label: string }[] = [];
  for (const part of ordered) {
    const minutes = Math.max(1, Math.round(part.minutes ?? FALLBACK_PART_MINUTES));
    const count = Math.max(1, Math.ceil(minutes / daily));
    const base = Math.floor(minutes / count);
    const remainder = minutes - base * count;
    for (let i = 0; i < count; i += 1) {
      const slice = base + (i < remainder ? 1 : 0);
      chunks.push({
        partId: part.id,
        title: part.title,
        minutes: slice,
        label: count > 1 ? `${part.title} (جزء ${i + 1} من ${count})` : part.title,
      });
    }
  }

  const tasks: PlannedTask[] = [];
  let dayIndex = firstDayIndex;
  let cursor = new Date(startDate.getTime());
  for (const chunk of chunks) {
    let guard = 0;
    while (!studyDays.includes(cursor.getDay()) && guard < 14) {
      cursor = addDays(cursor, 1);
      guard += 1;
    }
    tasks.push({
      source_part_id: chunk.partId,
      title_ar: chunk.label,
      minutes: chunk.minutes,
      day_index: dayIndex,
      scheduled_for: isoDate(cursor),
    });
    dayIndex += 1;
    cursor = addDays(cursor, 1);
  }

  return tasks;
}

/** how many days the plan needs, from a part list and daily minutes */
export function planDayCount(parts: Pick<SourcePartRow, "minutes">[], dailyMinutes: number): number {
  const daily = Math.max(5, Math.round(dailyMinutes || 30));
  return parts.reduce((sum, p) => sum + Math.max(1, Math.ceil((p.minutes ?? FALLBACK_PART_MINUTES) / daily)), 0);
}
