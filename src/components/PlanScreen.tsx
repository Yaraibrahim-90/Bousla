import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getActiveEnrollment,
  getProfile,
  getSourceParts,
  getStageById,
  getStageSources,
  getStageProgress,
  getStageTasks,
  getStages,
  getTrackById,
  requireUser,
} from "@/lib/data";
import { ar, countAr, isoDate, minutesLabel, nouns, partLabel, shortDateLabel, weekdayName } from "@/lib/format";
import { PlanView } from "@/components/PlanView";
import { slideOpenDays } from "@/lib/plan";

const DAY_MS = 86400000;

export async function PlanScreen({
  stageId,
  backHref,
  backLabel = "رجوع للمرحلة",
  showTabs = false,
}: {
  stageId: string;
  backHref: string;
  backLabel?: string;
  showTabs?: boolean;
}) {
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, stageId);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const stages = track ? await getStages(supabase, track.id) : [];
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);
  if (!enrollment) notFound();

  const progress = await getStageProgress(supabase, enrollment.id);
  const stageProgress = progress.find((row) => row.stage_id === stage.id);
  const sources = await getStageSources(supabase, stage.id);
  const chosen =
    sources.find((row) => row.source_id === stageProgress?.chosen_source_id) ??
    sources.find((row) => row.is_default) ??
    sources[0] ??
    null;
  const parts = chosen ? await getSourceParts(supabase, chosen.source_id) : [];
  const tasks = await getStageTasks(supabase, enrollment.id, stage.id);

  /* her rule: an unfinished day takes the next free date counting from today, no gaps */
  const todayIso = isoDate(new Date());
  const dayOrder = Array.from(new Set(tasks.map((task) => task.scheduled_for ?? "unscheduled")));
  const slid = slideOpenDays(
    dayOrder.map((key) => ({
      key,
      scheduledFor: key === "unscheduled" ? null : key,
      done: tasks.filter((task) => (task.scheduled_for ?? "unscheduled") === key).every((task) => task.status === "done"),
    })),
    todayIso,
  );
  for (const row of slid) {
    const group = tasks.filter((task) => (task.scheduled_for ?? "unscheduled") === row.key);
    if (group.every((task) => task.scheduled_for === row.scheduledFor)) continue;
    await supabase.from("day_tasks").update({ scheduled_for: row.scheduledFor }).in("id", group.map((task) => task.id));
    group.forEach((task) => {
      task.scheduled_for = row.scheduledFor;
    });
  }

  const daily = profile?.daily_minutes ?? 30;
  const totalMinutes = tasks.reduce((sum, task) => sum + (task.minutes ?? 0), 0);
  const doneCount = tasks.filter((task) => task.status === "done").length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const dayKeys = Array.from(new Set(tasks.map((task) => task.scheduled_for).filter(Boolean))) as string[];
  const lastDate = dayKeys.length ? dayKeys[dayKeys.length - 1] : null;
  const nextStage = stages.find((s) => s.ord === stage.ord + 1);

  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today.getTime() + i * DAY_MS);
    const key = isoDate(date);
    const minutes = tasks
      .filter((task) => task.scheduled_for === key)
      .reduce((sum, task) => sum + (task.minutes ?? 0), 0);
    return { key, date, minutes, isToday: i === 0 };
  });

  const upcoming = tasks.filter((task) => task.status !== "done").slice(0, 3);
  /* every day shows all of its own parts — not just the first two sessions */
  const dayGroups: { key: string; tasks: typeof tasks; minutes: number }[] = [];
  for (const task of tasks) {
    const key = task.scheduled_for ?? "unscheduled";
    let group = dayGroups.find((row) => row.key === key);
    if (!group) {
      group = { key, tasks: [], minutes: 0 };
      dayGroups.push(group);
    }
    group.tasks.push(task);
    group.minutes += task.minutes ?? 0;
  }
  const todayKey = isoDate(new Date());
  const firstTask = upcoming[0] ?? null;
  const nextSessions = upcoming.slice(0, 2);
  const reminderHour = profile?.reminder_hour ?? 19;
  const reminderLabel = `${ar(reminderHour % 12 || 12)} ${reminderHour < 12 ? "ص" : "م"}`;
  const sessionDayLabel = (scheduledFor: string | null, reminder: string) => {
    if (!scheduledFor) return reminder;
    return scheduledFor === todayKey ? `النهاردة ${reminder}` : `${shortDateLabel(scheduledFor)} · ${reminder}`;
  };

  const groupsForView = dayGroups.map((group) => ({
    key: group.key,
    dayName: group.key === "unscheduled" ? "من غير تاريخ" : group.key === todayKey ? "النهاردة" : weekdayName(new Date(`${group.key}T00:00:00`)),
    dateLabel: group.key === "unscheduled" ? "" : shortDateLabel(group.key),
    count: group.tasks.length,
    minutes: group.minutes,
    sessions: group.tasks.map((task) => ({
      id: task.id,
      href: `/app/day/${task.id}`,
      title: partLabel(task.day_index, task.title_ar),
      minutes: task.minutes ?? 0,
      status: task.status,
    })),
  }));

  return (
    <PlanView
      title="خطتك جاهزة"
      subtitle={`المرحلة ${ar(stage.ord)} · ${stage.name_ar} · بعد اختيار الوقت`}
      showTabs={showTabs}
      sideLabel="خطة المرحلة"
      sideCount={tasks.length}
      pct={pct}
      totalLabel={`${minutesLabel(totalMinutes)} إجمالي`}
      daysMeta={`${countAr(dayKeys.length, nouns.day)} · ${countAr(daily, nouns.minute)} في اليوم`}
      afterCard={
        nextStage
          ? {
              title: "بعد المرحلة دي",
              body: `المرحلة ${ar(nextStage.ord)}: ${nextStage.name_ar} — يفتح لوحدها لما تخلص ${countAr(tasks.length, nouns.part)}.`,
            }
          : null
      }
      pillLabel={`المرحلة ${ar(stage.ord)} · ${stage.name_ar}`}
      stats={{
        daily,
        days: dayKeys.length,
        lastDate: lastDate ? shortDateLabel(lastDate) : null,
        lastLabel: "آخر يوم في المرحلة",
        reminder: reminderLabel,
      }}
      week={week.map((day) => ({
        key: day.key,
        name: day.isToday ? "النهاردة" : weekdayName(day.date),
        minutes: day.minutes,
        isToday: day.isToday,
      }))}
      dayGroups={groupsForView}
      planTitle="خطة المرحلة يوم بيوم"
      planCount={tasks.length}
      planCountNoun="part"
      editHref={`/app/plan/${stage.id}/edit`}
      notice={`لو فوتت يوم، الخطة بتتظبط لوحدها — آخر يوم ليك ${lastDate ? shortDateLabel(lastDate) : "—"}.`}
      foot={
        firstTask
          ? { href: `/app/day/${firstTask.id}`, label: `ابدأ ${partLabel(firstTask.day_index, null)}` }
          : { href: backHref, label: backLabel }
      }
      footSecond={{ href: "/app", label: "أعمل النهاردة" }}
      footNote="تقدر تغيّر من الإعدادات"
      backHref={backHref}
      backLabel={backLabel}
      emptyText="مفيش جلسات في المرحلة دي لسه."
    />
  );
}
