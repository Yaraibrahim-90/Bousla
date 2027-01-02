import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { countAr, nouns } from "@/lib/format";
import { adminAttachCourseSourceAction, adminCreateCourseAction } from "@/app/actions/courses";

/* item 15: the admin adds a course and attaches the sources it carries */
export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; attached?: string; error?: string }>;
}) {
  const { created, attached, error } = await searchParams;
  const { supabase } = await requireAdmin();

  const [courseRes, sourceRes] = await Promise.all([
    supabase
      .from("courses")
      .select("id, title_ar, summary_ar, level, kind, is_published, cover_url, course_sources(source_id)")
      .order("created_at", { ascending: false }),
    supabase.from("sources").select("id, title_ar").order("title_ar"),
  ]);
  const courses = ((courseRes.data ?? []) as unknown) as {
    id: string;
    title_ar: string;
    summary_ar: string | null;
    level: string | null;
    kind: string;
    is_published: boolean;
    course_sources: { source_id: string }[];
  }[];
  const sources = ((sourceRes.data ?? []) as unknown) as { id: string; title_ar: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الكورسات</h1>
        <p className="page-sub">كورس اسمه ومصادره، بيظهر للطلاب في صفحة كورسات.</p>
      </div>

      {created ? <div className="notice-strip">الكورس اتنشر.</div> : null}
      {attached ? <div className="notice-strip">المصدر اتضاف للكورس.</div> : null}
      {error ? <div className="form-error">مقدرناش نحفظ الكورس.</div> : null}

      <div className="sub-stack">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">كورس جديد</h2>
          </div>
          <form action={adminCreateCourseAction} className="stack" style={{ maxWidth: 620 }}>
            <div>
              <label className="label" htmlFor="c-title">اسم الكورس</label>
              <input className="input" id="c-title" name="title_ar" required placeholder="أساسيات بايثون" />
            </div>
            <div>
              <label className="label" htmlFor="c-summary">سطر عنه</label>
              <input className="input" id="c-summary" name="summary_ar" />
            </div>
            <div>
              <label className="label" htmlFor="c-level">المستوى</label>
              <input className="input" id="c-level" name="level" placeholder="مبتدئ" />
            </div>
            <div>
              <label className="label" htmlFor="c-cover-file">صورة الكورس</label>
              <input className="input" id="c-cover-file" name="cover_file" type="file" accept="image/*" />
              <p className="tiny muted" style={{ marginTop: 4 }}>أو حطي لينك صورة:</p>
              <input className="input" id="c-cover" name="cover_url" placeholder="https://…" />
              <p className="tiny muted" style={{ marginTop: 4 }}>لو سيبتيها فاضية، الكارت هياخد شكل من ألوان الموقع.</p>
            </div>
            <div>
              <label className="label" htmlFor="c-sources">مصادره (اختار واحد أو أكتر)</label>
              <select className="input" id="c-sources" name="source_ids" multiple size={6}>
                {sources.map((source) => (
                  <option key={source.id} value={source.id}>{source.title_ar}</option>
                ))}
              </select>
            </div>
            <button className="btn btn--primary btn--sm" type="submit">انشر الكورس</button>
          </form>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">الكورسات الموجودة</h2>
          </div>
          {courses.length ? (
            <div className="adm-list">
              {courses.map((course) => (
                <div key={course.id} className="adm-row">
                  <div className="adm-row__body">
                    <div className="adm-row__title">{course.title_ar}</div>
                    <div className="adm-row__meta">
                      {[
                        course.kind === "imported" ? "كورس طالب" : "كورس المنصة",
                        course.level ?? "",
                        course.course_sources?.length
                          ? countAr(course.course_sources.length, nouns.source)
                          : "من غير مصادر",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <Link className="btn btn--sm" href={`/admin/courses/${course.id}`}>أسئلته</Link>
                  <form action={adminAttachCourseSourceAction} className="adm-filters">
                    <input type="hidden" name="courseId" value={course.id} />
                    <select className="input" name="source_id" defaultValue="" style={{ maxWidth: 220 }}>
                      <option value="">ضيف مصدر…</option>
                      {sources.map((source) => (
                        <option key={source.id} value={source.id}>{source.title_ar}</option>
                      ))}
                    </select>
                    <button className="btn btn--sm" type="submit">ضيف</button>
                  </form>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">مفيش كورسات لسه.</p>
          )}
        </section>
      </div>
    </div>
  );
}
