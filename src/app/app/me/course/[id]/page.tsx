import { notFound } from "next/navigation";
import { CourseDash } from "@/components/CourseDash";
import { getProfile, requireUser } from "@/lib/data";
import { isoDate, shortDateLabel, weekdayName } from "@/lib/format";

const DAY_MS = 86400000;
const cairoDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

/* the old مساري dashboard, scoped to the one course the student pressed «تقدّمي» on */
export default async function MeCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const [courseRes, enrollRes, profile] = await Promise.all([
    supabase.from("courses").select("id, title_ar").eq("id", id).maybeSingle(),
    supabase
      .from("course_enrollments")
      .select("id, daily_minutes")
      .eq("course_id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    getProfile(supabase, user.id),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as { id: string; title_ar: string };
  const enrollment = enrollRes.data as { id: string; daily_minutes: number | null } | null;
  if (!enrollment) notFound();

  const { data: taskRows } = await supabase
    .from("course_tasks")
    .select("id, day_index, minutes, title_ar, status, done_at, scheduled_for")
    .eq("course_enrollment_id", enrollment.id)
    .order("day_index", { ascending: true });
  const tasks = ((taskRows ?? []) as unknown) as {
    id: string;
    day_index: number;
    minutes: number | null;
    title_ar: string | null;
    status: string;
    done_at: string | null;
    scheduled_for: string | null;
  }[];

  const done = tasks.filter((task) => task.status === "done");
  const next = tasks.find((task) => task.status !== "done") ?? null;
  const lastScheduled = tasks.map((task) => task.scheduled_for).filter((key): key is string => Boolean(key)).sort().slice(-1)[0] ?? null;
  const now = Date.now();
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now - (6 - i) * DAY_MS);
    const key = cairoDay(date);
    return {
      key,
      name: i === 6 ? "النهاردة" : weekdayName(date),
      minutes: done.filter((task) => task.done_at && cairoDay(new Date(task.done_at)) === key).reduce((sum, task) => sum + (task.minutes ?? 0), 0),
    };
  });
  const recent = done
    .filter((task) => task.done_at)
    .sort((a, b) => new Date(b.done_at as string).getTime() - new Date(a.done_at as string).getTime())
    .slice(0, 5)
    .map((task) => ({
      id: task.id,
      date: new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long" }).format(new Date(task.done_at as string)),
      title: `يوم ${task.day_index}${task.title_ar ? ` · ${task.title_ar}` : ""}`,
      minutes: task.minutes ?? 0,
    }));

  return (
    <CourseDash
      courseId={course.id}
      courseTitle={course.title_ar}
      days={tasks.length}
      doneDays={done.length}
      doneMinutes={done.reduce((sum, task) => sum + (task.minutes ?? 0), 0)}
      nextDay={next ? next.day_index : null}
      lastDay={lastScheduled}
      daily={Math.max(5, enrollment.daily_minutes ?? profile?.daily_minutes ?? 30)}
      weekDays={weekDays}
      recent={recent}
      backHref="/app/me"
    />
  );
}
