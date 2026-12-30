import Link from "next/link";
import { ar, partLabel, shortDateLabel } from "@/lib/format";

export type PlanListDay = {
  key: string;
  isToday: boolean;
  minutes: number;
  tasks: { id: string; day_index: number; title_ar: string | null; status: string }[];
};

/**
 * «الخطة كلها» — the one plan list. Used by the plan screen and by مساري's
 * الخطة tab so the two can't drift apart. The day total shows once, in the
 * day head; rows carry the part name and its state only.
 */
export function PlanList({ days }: { days: PlanListDay[] }) {
  return (
    <div className="rdy-plan">
      {days.map((day) => (
        <div key={day.key} className={`rdy-plan__day${day.isToday ? " is-today" : ""}`}>
          <div className="rdy-plan__head">
            <span className="rdy-plan__date">{day.isToday ? "النهاردة" : shortDateLabel(day.key)}</span>
            <span className="rdy-plan__min">{`${ar(day.minutes)} دقيقة`}</span>
          </div>
          {day.tasks.map((task) => (
            <Link
              key={task.id}
              href={`/app/day/${task.id}`}
              className={`rdy-plan__row${task.status === "done" ? " is-done" : ""}`}
            >
              <span className="rdy-plan__dot">{task.status === "done" ? "✓" : ""}</span>
              <span className="rdy-plan__title">{partLabel(task.day_index, task.title_ar)}</span>
              <span className={`me-idx__state${task.status === "done" ? " me-idx__state--done" : ""}`}>
                {task.status === "done" ? "خلص" : "لسه"}
              </span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
