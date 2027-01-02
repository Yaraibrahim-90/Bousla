import { notFound } from "next/navigation";
import { TimePlan } from "@/components/TimePlan";
import { getSourceParts, requireUser } from "@/lib/data";
import { saveCourseTimeAction } from "@/app/actions/courses";

/* the course's time page: the same wizard a stage shows before its plan */
export default async function CourseTimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const [courseRes, enrollRes, profileRes] = await Promise.all([
    supabase.from("courses").select("id, title_ar").eq("id", id).maybeSingle(),
    supabase.from("course_enrollments").select("source_id, daily_minutes").eq("course_id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("daily_minutes, days_per_week, study_days").eq("id", user.id).maybeSingle(),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as { id: string; title_ar: string };
  const enrollment = enrollRes.data as { source_id: string | null; daily_minutes: number | null } | null;
  const profile = profileRes.data as
    | { daily_minutes: number | null; days_per_week: number | null; study_days: number[] | null }
    | null;

  const parts = enrollment?.source_id ? await getSourceParts(supabase, enrollment.source_id) : [];
  const { data: sourceRow } = enrollment?.source_id
    ? await supabase.from("sources").select("title_ar, total_minutes").eq("id", enrollment.source_id).maybeSingle()
    : { data: null };
  const source = sourceRow as { title_ar: string; total_minutes: number | null } | null;

  return (
    <TimePlan
      stageId={id}
      idName="courseId"
      action={saveCourseTimeAction}
      backHref={`/app/course/${id}`}
      subject="course"
      stageOrd={1}
      stageName={course.title_ar}
      trackName=""
      sourceTitle={source?.title_ar ?? null}
      stageMinutes={source?.total_minutes ?? 0}
      initialMinutes={enrollment?.daily_minutes ?? profile?.daily_minutes ?? 30}
      initialDays={profile?.days_per_week ?? 5}
      initialPicked={(profile?.study_days ?? []).slice()}
      parts={parts.map((part) => ({ id: part.id, ord: part.ord, title: part.title, minutes: part.minutes }))}
    />
  );
}
