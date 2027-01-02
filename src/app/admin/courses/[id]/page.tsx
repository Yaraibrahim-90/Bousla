import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/data";
import { ar } from "@/lib/format";
import { adminSaveCourseQuestionsAction } from "@/app/actions/courses";

type CourseQuestion = { q: string; options: string[]; correct: number };

export default async function AdminCourseQuestionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: courseRow } = await supabase.from("courses").select("id, title_ar, questions").eq("id", id).maybeSingle();
  if (!courseRow) notFound();
  const course = courseRow as { id: string; title_ar: string; questions?: unknown };
  const questions = (Array.isArray(course.questions) ? course.questions : []) as CourseQuestion[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">أسئلة الكورس</h1>
        <p className="page-sub">{course.title_ar} · بتفتح للطالب بعد آخر يوم في الكورس</p>
      </div>

      {saved ? <div className="notice-strip">الأسئلة اتحفظت.</div> : null}
      {error ? <div className="form-error">مقدرناش نحفظ الأسئلة.</div> : null}

      <form action={adminSaveCourseQuestionsAction} className="stack" style={{ maxWidth: 700 }}>
        <input type="hidden" name="courseId" value={course.id} />
        {[1, 2, 3, 4, 5].map((index) => {
          const question = questions[index - 1];
          return (
            <section key={index} className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">سؤال {ar(index)}</h2>
              </div>
              <div className="stack">
                <input className="input" name={`q${index}_prompt`} defaultValue={question?.q ?? ""} placeholder="نص السؤال" />
                {[1, 2, 3, 4].map((optionIndex) => (
                  <div key={optionIndex}>
                    <label className="label" htmlFor={`q${index}_opt${optionIndex}`}>{`اختيار ${ar(optionIndex)}`}</label>
                    <input
                      className="input"
                      id={`q${index}_opt${optionIndex}`}
                      name={`q${index}_opt${optionIndex}`}
                      defaultValue={question?.options?.[optionIndex - 1] ?? ""}
                      placeholder="اكتب الاختيار"
                    />
                  </div>
                ))}
                <div>
                  <label className="label" htmlFor={`q${index}_correct`}>الإجابة الصح</label>
                  <select className="input" id={`q${index}_correct`} name={`q${index}_correct`} defaultValue={String(question?.correct ?? 0)} style={{ maxWidth: 200 }}>
                    <option value="0">اختيار ١</option>
                    <option value="1">اختيار ٢</option>
                    <option value="2">اختيار ٣</option>
                    <option value="3">اختيار ٤</option>
                  </select>
                </div>
              </div>
            </section>
          );
        })}
        <div className="adm-filters">
          <button className="btn btn--primary btn--sm" type="submit">احفظ الأسئلة</button>
          <Link className="btn btn--sm" href="/admin/courses">رجوع للكورسات</Link>
        </div>
      </form>
    </div>
  );
}
