import Link from "next/link";
import { requireUser } from "@/lib/data";
import { importCourseAction } from "@/app/actions/courses";
import { MeView } from "../view";

/* كورساتي: the courses the learner made himself, plus «اعمل كورس» */
export default async function MyCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("courses")
    .select("id, title_ar, kind, created_at, course_sources(source_id)")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });
  const mine = ((data ?? []) as unknown) as { id: string; title_ar: string; course_sources: { source_id: string }[] }[];

  return (
    <MeView
      tab="courses"
      extra={
        <div className="sub-stack">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">اعمل كورس</h2>
            </div>
            <p className="me-empty">حط لينك يوتيوب واسم، وإحنا نقسمه لك أيام على وقتك.</p>
            {error ? (
              <div className="form-error">
                {error === "link" ? "اللينك مش لينك يوتيوب." : "اكتب الاسم واللينك."}
              </div>
            ) : null}
            <form action={importCourseAction} className="stack" style={{ maxWidth: 560, marginTop: 10 }}>
              <div>
                <label className="label" htmlFor="mc-title">اسم الكورس</label>
                <input className="input" id="mc-title" name="title_ar" required />
              </div>
              <div>
                <label className="label" htmlFor="mc-url">لينك يوتيوب</label>
                <input className="input" id="mc-url" name="url" placeholder="https://youtu.be/…" required />
              </div>
              <div>
                <label className="label" htmlFor="mc-minutes">الفيديو ده كام دقيقة؟</label>
                <input className="input" id="mc-minutes" name="minutes" type="number" min={1} max={2000} required style={{ maxWidth: 160 }} />
                <p className="tiny muted" style={{ marginTop: 4 }}>لو اللينك اتقرا، الرقم ده بيتظبط لوحده.</p>
              </div>
              <button className="btn btn--primary btn--sm" type="submit">اعمل الكورس</button>
            </form>
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">كورساتي</h2>
            </div>
            {mine.length ? (
              <div className="adm-list">
                {mine.map((course) => (
                  <Link key={course.id} href={`/app/course/${course.id}`} className="adm-row">
                    <div className="adm-row__body">
                      <div className="adm-row__title">{course.title_ar}</div>
                      <div className="adm-row__meta">
                        {course.course_sources?.length ? `${course.course_sources.length} مصدر` : "من غير مصادر"}
                      </div>
                    </div>
                    <span className="adm-pill">افتح</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="me-empty">لسه مفيش كورسات عملتها.</p>
            )}
          </section>
        </div>
      }
    />
  );
}
