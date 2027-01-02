import Link from "next/link";
import { notFound } from "next/navigation";
import { ar } from "@/lib/format";
import { getQuizQuestions, requireUser } from "@/lib/data";
import { getLanguageBySlug, getLevelByCode, getLevelStages } from "@/lib/lang";
import { StageQuiz } from "@/components/StageQuiz";

export default async function LangQuizPage({
  params,
}: {
  params: Promise<{ slug: string; level: string; ord: string }>;
}) {
  const { slug, level: levelCode, ord } = await params;
  const { supabase } = await requireUser();

  const found = await getLanguageBySlug(supabase, slug);
  if (!found) notFound();
  const { track, language } = found;
  const level = await getLevelByCode(supabase, language.id, decodeURIComponent(levelCode));
  if (!level) notFound();
  const stages = await getLevelStages(supabase, level.id);
  const ordNum = Number(ord);
  const row = stages.find((s) => s.ord === ordNum);
  if (!row) notFound();
  const stage = row.stage;
  const questions = await getQuizQuestions(supabase, stage.id);
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">كويز المرحلة {ar(ordNum)}</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · {stage.name_ar}
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          {questions.length ? (
            <>
              <section className="lng-hero">
                <div className="lng-hero__top">
                  <span className="lng-hero__kicker">
                    كويز المرحلة {ar(ordNum)} · {ar(questions.length)} سؤال
                  </span>
                  <span className="lng-count">لازم ٧ صح</span>
                </div>
              </section>
              <StageQuiz
                stageId={stage.id}
                stageOrd={ordNum}
                questions={questions.map((q) => ({ id: q.id, question_ar: q.question_ar, options: q.options, sort: q.sort }))}
                projectHref={`${base}/project`}
              />
            </>
          ) : (
            <div className="empty-box">
              <p className="empty-box__title">كويز المرحلة لسه بيتحضّر</p>
              <p className="empty-box__body">أول ما تنزل أسئلة المرحلة دي هتلاقيها هنا، وكل سؤال مربوط بالجزء اللي جاي منه.</p>
            </div>
          )}
        </div>

        <aside className="trk__side">
          <div className="trk-card">
            <span className="trk-card__label">لو منجحتش</span>
            <p className="trk-card__body">
              ترجع للأجزاء اللي غلطت فيها، وبعدها تعيد الكويز — مفيش عقوبة.
            </p>
          </div>
          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">بعد الكويز</span>
            <p className="trk-card__body">
              مشروع المرحلة: تسجيل دقيقة.
            </p>
            <Link className="btn btn--sm" style={{ marginTop: 8 }} href={`${base}/project`}>
              مشروع المرحلة
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
