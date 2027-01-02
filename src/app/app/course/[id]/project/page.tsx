import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/data";
import { dateLabel } from "@/lib/format";
import { submitCourseProjectAction } from "@/app/actions/course-quiz";

const STATUS_LABEL: Record<string, string> = {
  none: "لسه مسلمتش",
  pending: "مستني المراجعة",
  approved: "اتقبل",
  rejected: "محتاج تعديل",
};

/* the course project: one submission per learner, opened after the course days are done */
export default async function CourseProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { id } = await params;
  const { sent, error } = await searchParams;
  const { supabase, user } = await requireUser();

  const { data: courseRow } = await supabase.from("courses").select("id, title_ar").eq("id", id).maybeSingle();
  if (!courseRow) notFound();
  const course = courseRow as { id: string; title_ar: string };

  const { data: enrollmentRow } = await supabase
    .from("course_enrollments")
    .select("id, project_url, project_note, project_status, project_submitted_at")
    .eq("course_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  const enrollment = enrollmentRow as
    | { id: string; project_url: string | null; project_note: string | null; project_status: string; project_submitted_at: string | null }
    | null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مشروع الكورس</h1>
        <p className="page-sub">{course.title_ar}</p>
      </div>

      {sent ? <div className="notice-strip">مشروعك وصل، ومستني المراجعة.</div> : null}
      {error ? <div className="form-error">حط لينك الشغل الأول.</div> : null}

      {!enrollment ? (
        <div className="empty-box">
          <p className="empty-box__title">ابدأ الكورس الأول</p>
          <p className="empty-box__body">المشروع بيفتح بعد ما تخلص أيام الكورس.</p>
          <Link className="btn btn--primary" href={`/app/course/${id}`} style={{ marginTop: 14 }}>
            رجوع للكورس
          </Link>
        </div>
      ) : (
        <div className="sub-stack">
          <section className="trk-card">
            <h2 className="trk-card__label">حالتك</h2>
            <p className="trk-card__meta">
              {[
                STATUS_LABEL[enrollment.project_status] ?? enrollment.project_status,
                enrollment.project_submitted_at ? dateLabel(enrollment.project_submitted_at) : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {enrollment.project_url ? (
              <p className="trk-card__meta" style={{ marginTop: 6, direction: "ltr", textAlign: "right" }}>
                {enrollment.project_url}
              </p>
            ) : null}
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">سلّم شغلك</h2>
            {enrollment.project_status !== "none" ? (
              <p className="trk-card__meta">شغلك مسجل، ومش بيتسلم تاني من هنا.</p>
            ) : (
            <form action={submitCourseProjectAction} className="stack" style={{ maxWidth: 560 }}>
              <input type="hidden" name="courseId" value={id} />
              <div>
                <label className="label" htmlFor="cp-url">لينك الشغل</label>
                <input className="input" id="cp-url" name="url" defaultValue={enrollment.project_url ?? ""} required />
              </div>
              <div>
                <label className="label" htmlFor="cp-note">جمل عن اللي عملته</label>
                <textarea className="input" id="cp-note" name="note" rows={3} defaultValue={enrollment.project_note ?? ""} />
              </div>
              <button className="btn btn--primary btn--sm" type="submit">سلّم المشروع</button>
            </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
