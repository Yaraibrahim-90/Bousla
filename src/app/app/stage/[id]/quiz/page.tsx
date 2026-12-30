import Link from "next/link";
import { notFound } from "next/navigation";
import { StageQuiz } from "@/components/StageQuiz";
import { getQuizQuestions, getStageById, getStages, getTrackById, requireUser } from "@/lib/data";
import { ar, countAr } from "@/lib/format";

export default async function StageQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const stage = await getStageById(supabase, id);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const stages = track ? await getStages(supabase, track.id) : [];
  const questions = await getQuizQuestions(supabase, stage.id);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{`أسئلة المرحلة ${ar(stage.ord)}`}</h1>
        <p className="page-sub">
          {[track?.name_ar, stage.name_ar, questions.length ? countAr(questions.length, { one: "سؤال", two: "سؤالين", few: "أسئلة", many: "سؤال" }) : null]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {questions.length ? (
        <StageQuiz
          stageId={stage.id}
          stageOrd={stage.ord}
          questions={questions.map((question) => ({
            id: question.id,
            question_ar: question.question_ar,
            options: question.options,
            sort: question.sort,
          }))}
          projectHref={`/app/stage/${stage.id}/submit`}
        />
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">المرحلة دي مفيهاش أسئلة لسه</p>
          <p className="empty-box__body">الأسئلة بتتضاف من ناحية الأدمن، وأول ما تنزل هتلاقيها هنا.</p>
          <Link className="btn" href={`/app/stage/${stage.id}`}>
            رجوع للمرحلة
          </Link>
        </div>
      )}

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href={`/app/stage/${stage.id}`}>
          صفحة المرحلة
        </Link>
        {stages.length ? <span className="adm-chip">{`${ar(stages.length)} مراحل في المسار`}</span> : null}
      </div>
    </div>
  );
}
