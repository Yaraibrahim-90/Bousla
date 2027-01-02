import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";
import { getStageProjects, requireUser } from "@/lib/data";
import { getLanguageBySlug, getLevelByCode, getLevelStages } from "@/lib/lang";
import { AudioRecorder } from "@/components/lang/AudioRecorder";
import { PROJECT_STATUS_LABEL } from "@/lib/format";

export default async function LangProjectPage({
  params,
}: {
  params: Promise<{ slug: string; level: string; ord: string }>;
}) {
  const { slug, level: levelCode, ord } = await params;
  const { supabase, user } = await requireUser();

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
  const projects = await getStageProjects(supabase, user.id, stage.id);
  const last = projects[0] ?? null;
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">مشروع المرحلة {ar(ordNum)}</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · آخر خطوة قبل المرحلة {ar(ordNum + 1)}
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero">
            <div className="lng-hero__top">
              <div>
                <h2 className="lng-hero__title">
                  مشروع المرحلة {ar(ordNum)}: {stage.name_ar}
                </h2>
                <p className="lng-hero__meta">{stage.project_brief_ar ?? "المطلوب في المشروع لسه بيتكتب — مش هخترعه."}</p>
              </div>
              <span className="lng-count">آخر خطوة</span>
            </div>
          </section>

          {last ? (
            <section className="lng-panel lng-panel--teal">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">تسليمك</h2>
                <span className="lng-count">{PROJECT_STATUS_LABEL[last.status] ?? last.status}</span>
              </div>
              {last.review_note ? (
                <p className="lng-note" style={{ textAlign: "right", marginTop: 8 }}>
                  ملاحظة المراجعة: {last.review_note}
                </p>
              ) : null}
              <p className="lng-note" style={{ textAlign: "right", marginTop: 6 }}>
                المراجعة يوم على الأكثر. المرحلة تفضل مفتوحة لحد ما المشروع يتقبل.
              </p>
            </section>
          ) : null}

          <div className="lng-cols">
            <section className="lng-panel">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">اللي بيتقيم</h2>
              </div>
              {stage.project_criteria.length ? (
                <div className="lng-crit">
                  {stage.project_criteria.map((line) => (
                    <div key={line} className="lng-crit__row">
                      <span className="lng-crit__box" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="lng-note" style={{ marginTop: 8 }}>
                  معايير التقييم لسه بتتكتب.
                </p>
              )}
              <p className="lng-note" style={{ marginTop: 10, textAlign: "right" }}>
                مش لازم تكون مثالي — لازم يبان إنك فهمت المرحلة.
              </p>
            </section>

            <AudioRecorder stageId={stage.id} back={`${base}/project`} />
          </div>

          <div className="lng-actions">
            <span className="lng-actions__hint">المراجعة يوم على الأكثر.</span>
            <div className="lng-actions__btns">
              {stage.project_sample_url ? (
                <a className="btn" href={stage.project_sample_url} target="_blank" rel="noreferrer">
                  اسمع متال
                </a>
              ) : null}
              <Link className="btn" href={base}>
                رجوع للمرحلة
              </Link>
            </div>
          </div>
        </div>

        <aside className="trk__side">
          <div className="trk-card">
            <span className="trk-card__label">بعد التسليم</span>
            <ul className="bullet">
              <li>نراجع التسجيل</li>
              <li>نفتح المرحلة اللي بعدها</li>
              <li>تاخد شارة {level.code}</li>
            </ul>
          </div>
          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">ولو مرفعتش؟</span>
            <p className="trk-card__body">
              المرحلة تفضل مفتوحة، وتقدر ترجع تراجع أجزاء المرحلة {ar(ordNum)} في أي وقت.
            </p>
          </div>
          <div className="trk-card">
            <span className="trk-card__label">المرحلة</span>
            <p className="trk-card__body">
              {stage.name_ar}
              {stage.est_minutes ? ` · ${minutesLabel(stage.est_minutes)}` : ""}
            </p>
            <p className="trk-card__meta">{countAr(stages.length, nouns.stage)} في {level.code}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
