import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/data";
import { countAr } from "@/lib/format";
import { CourseQuiz } from "@/components/CourseQuiz";

type CourseQuestion = { q: string; options: string[]; correct: number };

export default async function CourseQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const { data: courseRow } = await supabase.from("courses").select("id, title_ar, questions").eq("id", id).maybeSingle();
  if (!courseRow) notFound();
  const course = courseRow as { id: string; title_ar: string; questions?: unknown };
  const questions = (Array.isArray(course.questions) ? course.questions : []) as CourseQuestion[];

  const { data: enrollmentRow } = await supabase
    .from("course_enrollments")
    .select("id")
    .eq("course_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  const enrollment = enrollmentRow as { id: string } | null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">أسئلة الكورس</h1>
        <p className="page-sub">
          {[course.title_ar, questions.length ? countAr(questions.length, { one: "سؤال", two: "سؤالين", few: "أسئلة", many: "سؤال" }) : "لسه مفيش أسئلة"]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {!enrollment ? (
        <div className="empty-box">
          <p className="empty-box__title">ابدأ الكورس الأول</p>
          <p className="empty-box__body">اختار مصدر وابدأ، والأسئلة بتفتح بعد آخر يوم.</p>
          <Link className="btn btn--primary" href={`/app/course/${id}`} style={{ marginTop: 14 }}>
            رجوع للكورس
          </Link>
        </div>
      ) : questions.length ? (
        <CourseQuiz
          courseId={id}
          questions={questions.map((question) => ({ q: question.q, options: question.options }))}
          projectHref={`/app/course/${id}/project`}
        />
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش أسئلة للكورس ده لسه</p>
          <p className="empty-box__body">أول ما تتضاف، هتلاقيها هنا بعد ما تخلص الأيام.</p>
        </div>
      )}
    </div>
  );
}
