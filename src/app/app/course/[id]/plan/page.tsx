import { notFound } from "next/navigation";
import { PlanView, type PlanDayGroup } from "@/components/PlanView";
import { slideOpenDays } from "@/lib/plan";
import { requireUser } from "@/lib/data";
import { ar, countAr, isoDate, minutesLabel, nouns, partLabel, shortDateLabel, weekdayName } from "@/lib/format";

const DAY_MS = 86400000;

/* the course plan IS the stage plan: same component, same week strip, same day-by-day
   list — each course day shows the part of the source it covers and that part's time. */
export default async function CoursePlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const [courseRes, enrollRes, profileRes] = await Promise.all([
    supabase.from("courses").select("id, title_ar").eq("id", id).maybeSingle(),
    supabase.from("course_enrollments").select("id, daily_minutes, source_id").eq("course_id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("daily_minutes, reminder_hour").eq("id", user.id).maybeSingle(),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as { id: string; title_ar: string };
  const enrollment = enrollRes.data as { id: string; daily_minutes: number | null; source_id: string | null } | null;
  if (!enrollment) notFound();
  const profile = profileRes.data as { daily_minutes: number | null; reminder_hour: number | null } | null;

  const [taskRes, partRes] = await Promise.all([
    supabase
      .from("course_tasks")
      .select("id, day_index, minutes, title_ar, status, scheduled_for, source_part_id")
      .eq("course_enrollment_id", enrollment.id)
      .order("day_index", { ascending: true }),
    enrollment.source_id
      ? supabase.from("source_parts").select("id, ord, title, minutes").eq("source_id", enrollment.source_id).order("ord", { ascending: true })
      : Promise.resolve({ data: [] as { id: string; ord: number; title: string | null; minutes: number | null }[] }),
  ]);
  const tasks = ((taskRes.data ?? []) as unknown) as {
    id: string;
    day_index: number;
    minutes: number | null;
    title_ar: string | null;
    status: string;
    scheduled_for: string | null;
    source_part_id: string | null;
  }[];
  const parts = ((partRes.data ?? []) as unknown) as { id: string; ord: number; title: string | null; minutes: number | null }[];
  const partById = new Map(parts.map((part) => [part.id, part]));

  /* her rule: an unfinished day takes the next free date counting from today, no gaps */
  const todayIso = isoDate(new Date());
  const slid = slideOpenDays(
    tasks.map((task) => ({ key: task.id, scheduledFor: task.scheduled_for, done: task.status === "done" })),
    todayIso,
  );
  for (const row of slid) {
    const task = tasks.find((t) => t.id === row.key);
    if (!task || task.scheduled_for === row.scheduledFor) continue;
    await supabase.from("course_tasks").update({ scheduled_for: row.scheduledFor }).eq("id", task.id);
    task.scheduled_for = row.scheduledFor;
  }

  const daily = Math.max(5, enrollment.daily_minutes ?? profile?.daily_minutes ?? 30);
  const totalMinutes = tasks.reduce((sum, task) => sum + (task.minutes ?? 0), 0);
  const doneCount = tasks.filter((task) => task.status === "done").length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const dayKeys = Array.from(new Set(tasks.map((task) => task.scheduled_for).filter(Boolean))) as string[];
  const lastDate = dayKeys.length ? dayKeys[dayKeys.length - 1] : null;
  const todayKey = todayIso;
  const reminderHour = profile?.reminder_hour ?? 19;
  const reminderLabel = `${ar(reminderHour % 12 || 12)} ${reminderHour < 12 ? "ص" : "م"}`;

  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today.getTime() + i * DAY_MS);
    const key = isoDate(date);
    const minutes = tasks
      .filter((task) => task.scheduled_for === key)
      .reduce((sum, task) => sum + (task.minutes ?? 0), 0);
    return { key, name: i === 0 ? "النهاردة" : weekdayName(date), minutes, isToday: i === 0 };
  });

  /* one group per course day, so every day shows the part it covers and that part's time */
  const dayGroups: PlanDayGroup[] = tasks.map((task) => {
    const part = task.source_part_id ? partById.get(task.source_part_id) ?? null : null;
    const dayLabel = task.title_ar && /[0-9\u0660-\u0669]/.test(task.title_ar) ? ar(task.title_ar) : "";
    const partName = dayLabel || (part ? partLabel(part.ord, null) : partLabel(task.day_index, task.title_ar));
    const range = "";
    return {
      key: task.id,
      dayName: `يوم ${ar(task.day_index)}`,
      dateLabel: task.scheduled_for ? shortDateLabel(task.scheduled_for) : "",
      count: 1,
      minutes: task.minutes ?? 0,
      sessions: [
        {
          id: task.id,
          href: `/app/course/${id}/day/${task.id}`,
          title: range ? `${partName} · ${range}` : partName,
          minutes: task.minutes ?? 0,
          status: task.status,
        },
      ],
    };
  });

  const firstOpen = tasks.find((task) => task.status !== "done") ?? null;

  return (
    <PlanView
      title="خطتك جاهزة"
      subtitle={`كورس ${course.title_ar} · بعد اختيار المصدر`}
      sideLabel="خطة الكورس"
      sideCount={tasks.length}
      pct={pct}
      totalLabel={`${minutesLabel(totalMinutes)} إجمالي`}
      daysMeta={`${countAr(tasks.length, nouns.day)} · ${countAr(daily, nouns.minute)} في اليوم`}
      afterCard={
        tasks.length
          ? {
              title: "آخر يوم في الكورس",
              body: `بعد ما تخلص ${countAr(tasks.length, nouns.day)} بتفتح أسئلة الكورس ومشروعه.`,
            }
          : null
      }
      pillLabel={`كورس ${course.title_ar}`}
      stats={{
        daily,
        days: tasks.length,
        lastDate: lastDate ? shortDateLabel(lastDate) : null,
        lastLabel: "آخر يوم في الكورس",
        reminder: reminderLabel,
      }}
      week={week}
      dayGroups={dayGroups}
      planTitle="خطة الكورس يوم بيوم"
      planCount={tasks.length}
      planCountNoun="day"
      editHref={`/app/plan/course/${id}`}
      notice="كل يوم بياخد جزء من المصدر، والأيام بتمشي بالترتيب لحد آخر يوم في الكورس."
      foot={
        firstOpen
          ? { href: `/app/course/${id}/day/${firstOpen.id}`, label: `ابدأ يوم ${ar(firstOpen.day_index)}` }
          : { href: `/app/course/${id}`, label: "رجوع للكورس" }
      }
      backHref={`/app/course/${id}`}
      backLabel="رجوع للكورس"
      emptyText="مفيش أيام لسه — اختار مصدر للكورس والخطة هتتظبط لوحدها."
    />
  );
}
