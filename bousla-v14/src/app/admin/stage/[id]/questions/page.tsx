import Link from "next/link";
import { notFound } from "next/navigation";
import { addQuizQuestionAction } from "@/app/actions/admin";
import { getStageById, getStageSources, getTrackById, requireAdmin } from "@/lib/data";
import { ar, shortMinutes } from "@/lib/format";

export default async function AdminStageQuestionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase } = await requireAdmin();

  const stage = await getStageById(supabase, id);
  if (!stage) notFound();
  const track = await getTrackById(supabase, stage.track_id);
  const links = await getStageSources(supabase, stage.id);
  const sources = links.map((link) => link.source).filter(Boolean);

  const { data: rows } = await supabase
    .from("quiz_questions")
    .select("id, question_ar, options, correct_index, start_second, source_id")
    .eq("stage_id", stage.id)
    .order("start_second", { ascending: true });
  const questions = (rows ?? []) as {
    id: string;
    question_ar: string;
    options: string[];
    correct_index: number;
    start_second: number | null;
    source_id: string | null;
  }[];

  const sourceName = new Map(sources.map((source) => [source!.id, source!.title_ar]));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">أسئلة المرحلة</h1>
        <p className="page-sub">
          {[track?.name_ar, `المرحلة ${ar(stage.ord)}`, `${ar(questions.length)} سؤال`].filter(Boolean).join(" · ")}
        </p>
      </div>

      <p className="sub-foot">
        السؤال بيتكتب على مصدر ودقيقة جوّه الفيديو، مش على جزء. أي طالب يقسّم المصدر على وقته، الجزء اللي فيه الدقيقة دي
        هو اللي بيوريه السؤال.
      </p>

      {query.saved ? <div className="form-notice">السؤال اتسجّل.</div> : null}
      {query.error ? (
        <div className="form-error">
          {query.error === "1" ? "لازم سؤال واختيارين على الأقل." : decodeURIComponent(query.error)}
        </div>
      ) : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">أسئلة المرحلة</h2>
            {questions.length === 0 ? (
              <p className="trk-card__body">لسه مفيش أسئلة على المرحلة دي.</p>
            ) : (
              <div className="stg-parts__list">
                {questions.map((question) => (
                  <div className="stg-parts__row" key={question.id}>
                    <span className="stg-parts__title">
                      {`${question.source_id ? sourceName.get(question.source_id) ?? "مصدر" : "بدون مصدر"} · دقيقة ${ar(
                        Math.round((question.start_second ?? 0) / 60),
                      )}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="stg">
          <form action={addQuizQuestionAction} className="trk-card">
            <input type="hidden" name="stageId" value={stage.id} />

            <h2 className="trk-card__label">سؤال جديد</h2>

            <label className="label">المصدر</label>
            <select className="input" name="sourceId" required defaultValue={sources[0]?.id ?? ""}>
              {sources.map((source) => (
                <option key={source!.id} value={source!.id}>
                  {`${source!.title_ar} · ${shortMinutes(source!.total_minutes)}`}
                </option>
              ))}
            </select>

            <label className="label">الدقيقة في الفيديو</label>
            <input className="input" type="number" name="minute" min={0} defaultValue={0} required />

            <label className="label">السؤال</label>
            <input className="input" name="question" required />

            <label className="label">الاختيارات (٢ على الأقل)</label>
            <input className="input" name="option1" required />
            <input className="input" name="option2" required />
            <input className="input" name="option3" />
            <input className="input" name="option4" />

            <label className="label">رقم الاختيار الصح (١ = الأول)</label>
            <input className="input" type="number" name="correct" min={1} max={4} defaultValue={1} required />

            <label className="label">ليه دا صح</label>
            <input className="input" name="reason" />

            <div className="stg-actions__btns" style={{ marginTop: 14 }}>
              <Link className="btn" href="/admin/tracks">
                رجوع
              </Link>
              <button className="btn btn--primary" type="submit">
                احفظ السؤال
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
