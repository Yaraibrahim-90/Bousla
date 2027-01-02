import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, dateLabel, nouns, PROJECT_STATUS_LABEL } from "@/lib/format";
import { getStageById, getStageProjects, getStageTasks, getActiveEnrollment, getQuizQuestions, requireUser } from "@/lib/data";

export default async function StageStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, id);
  if (!stage) notFound();

  const [projects, enrollment, quiz] = await Promise.all([
    getStageProjects(supabase, user.id, stage.id),
    getActiveEnrollment(supabase, user.id),
    getQuizQuestions(supabase, stage.id),
  ]);
  const project = projects[0] ?? null;
  if (!project) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">حالة التسليم</h1>
          <p className="page-sub">{stage.name_ar}</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">لسه مسلّمتش المشروع ده</p>
          <p className="empty-box__body">أول ما تسلّم مشروع المرحلة، هتلاقي هنا حالته وملاحظات المراجع.</p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn btn--primary" href={`/app/stage/${stage.id}/submit`}>
              سلّم المشروع
            </Link>
          </p>
        </div>
      </div>
    );
  }
  const tasks = enrollment ? await getStageTasks(supabase, enrollment.id, stage.id) : [];
  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const state = project.status;
  const title =
    state === "approved" ? "اتقبل" : state === "rejected" ? "محتاج تعديل" : "مستني مراجعة";

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">{title}</h1>
        <p className="page-sub">
          {[stage.name_ar, `المرحلة ${ar(stage.ord)}`, PROJECT_STATUS_LABEL[state]].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="sub-stack">
        <section className={`trk-card${state === "approved" ? " trk-card--teal" : state === "rejected" ? " trk-card--peach" : ""}`}>
          <h2 className="trk-card__label">
            {state === "approved"
              ? "شغلك اتقبل — المرحلة دي خلصت"
              : state === "rejected"
                ? "المراجع شاف حاجة محتاجة تعديل"
                : "وصلنا تسليمك، ومستني المراجعة"}
          </h2>
          <p className="trk-card__body">
            {state === "approved"
              ? "المرحلة اللي بعدها مفتوحة، والشارة بتتضاف لملفك."
              : state === "rejected"
                ? project.review_note || "المراجع مكتبش ملاحظة — تقدر تعدّل تسليمك وتعيده."
                : "المراجعة يوم على الأكثر. المرحلة تفضل مفتوحة لحد ما تتراجع."}
          </p>
          {state !== "pending" && project.review_note && state === "approved" ? (
            <p className="trk-card__meta">ملاحظة المراجع: {project.review_note}</p>
          ) : null}
          <div className="adm-filters" style={{ marginTop: 10 }}>
            {state === "rejected" ? (
              <Link className="btn btn--primary" href={`/app/stage/${stage.id}/submit`}>
                عدّل تسليمك
              </Link>
            ) : null}
            <Link className="btn" href={`/app/stage/${stage.id}`}>
              رجوع للمرحلة
            </Link>
          </div>
        </section>

        <section className="trk-card">
          <h2 className="trk-card__label">اللي سلّمته</h2>
          <div className="sub-list">
            <div className="sub-list__row">
              <span className="sub-list__num">١</span>
              <span>
                {project.file_url
                  ? /^https?:\/\//i.test(project.file_url)
                    ? "لينك التسليم"
                    : "ملف مرفوع"
                  : "من غير ملف"}
              </span>
            </div>
            <div className="sub-list__row">
              <span className="sub-list__num">٢</span>
              <span>اتسلّم {dateLabel(project.submitted_at)}</span>
            </div>
            {project.note ? (
              <div className="sub-list__row">
                <span className="sub-list__num">٣</span>
                <span>{project.note}</span>
              </div>
            ) : null}
          </div>
          {project.file_url ? (
            <p style={{ marginTop: 10 }}>
              <a className="btn btn--sm" href={project.file_url} target="_blank" rel="noreferrer">
                افتح اللي سلّمته
              </a>
            </p>
          ) : null}
        </section>

        <section className="trk-card">
          <h2 className="trk-card__label">حالة المرحلة</h2>
          <div className="sub-list">
            <div className="sub-list__row">
              <span className="sub-list__num">١</span>
              <span>
                الأجزاء: {tasks.length ? `${ar(doneTasks)} من ${countAr(tasks.length, nouns.lesson)}` : "لسه مفيش خطة أجزاء"}
              </span>
            </div>
            <div className="sub-list__row">
              <span className="sub-list__num">٢</span>
              <span>الكويز: {quiz.length ? `${countAr(quiz.length, { one: "سؤال", two: "سؤالين", few: "أسئلة", many: "سؤال" })}` : "لسه مفيش أسئلة"}</span>
            </div>
            <div className="sub-list__row">
              <span className="sub-list__num">٣</span>
              <span>المشروع: {PROJECT_STATUS_LABEL[state]}</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
