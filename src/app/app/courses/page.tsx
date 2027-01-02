import Link from "next/link";
import { requireUser } from "@/lib/data";
import { countAr, nouns } from "@/lib/format";

type Course = { id: string; title_ar: string; summary_ar: string | null; level: string | null; kind: string };

/* item 15: the courses we publish, each standing on its own — no track, no stages */
export default async function CoursesPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("courses")
    .select("id, title_ar, summary_ar, level, kind, course_sources(source_id)")
    .eq("is_published", true)
    .order("sort", { ascending: true })
    .order("created_at", { ascending: false });
  const courses = ((data ?? []) as unknown) as (Course & { course_sources: { source_id: string }[] })[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">كورسات</h1>
        <p className="page-sub">كورس لوحده، من غير ما تاخد مسار كامل.</p>
      </div>

      {courses.length ? (
        <div className="stack">
          {courses.map((course) => {
            const sourceCount = course.course_sources?.length ?? 0;
            return (
              <Link key={course.id} href={`/app/course/${course.id}`} className="trk-card">
                <div className="trk-card__head">
                  <div>
                    <h2 className="trk-card__title">{course.title_ar}</h2>
                    <p className="trk-card__meta">
                      {[course.level, sourceCount ? countAr(sourceCount, nouns.source) : "لسه من غير مصادر"]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="pill">افتح</span>
                </div>
                {course.summary_ar ? <p className="trk-card__meta">{course.summary_ar}</p> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش كورسات لسه</p>
          <p className="empty-box__body">أول ما نضيف كورس، هتلاقيه هنا.</p>
        </div>
      )}
    </div>
  );
}
