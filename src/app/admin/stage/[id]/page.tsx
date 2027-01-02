import Link from "next/link";
import { notFound } from "next/navigation";
import { saveProjectIdeasAction, saveStageDetailsAction } from "@/app/actions/admin";
import { getStageById, getStageSources, getTrackById, requireAdmin } from "@/lib/data";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";

export default async function AdminStageDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const { saved, error } = await searchParams;
  const { supabase } = await requireAdmin();

  const stage = await getStageById(supabase, id);
  if (!stage) notFound();
  const track = await getTrackById(supabase, stage.track_id);
  const sources = await getStageSources(supabase, stage.id);
  const { data: stageRows } = await supabase.from("stages").select("id").eq("track_id", stage.track_id);
  const stageCount = (stageRows ?? []).length;
  const criteria = Array.isArray(stage.project_criteria) ? stage.project_criteria : [];
  const rawIdeas = (stage as unknown as { project_ideas?: unknown }).project_ideas;
  const ideas = (Array.isArray(rawIdeas) ? rawIdeas : []) as { title: string; requirement?: string; steps: string[] }[];
  const sourcesMinutes = sources.reduce((sum, row) => sum + (row.source?.total_minutes ?? 0), 0);

  return (
    <div className="page">
      <div className="page-head page-head--wrap">
        <h1 className="page-title">
          المرحلة {ar(stage.ord)} · {stage.name_ar}
        </h1>
        <p className="page-sub">
          {[
            track?.name_ar,
            track?.is_published ? "منشورة" : "مسودة",
            sources.length ? countAr(sources.length, nouns.source) : null,
            stage.est_minutes ? minutesLabel(stage.est_minutes) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="adm-filters">
        <span className="adm-chip adm-chip--on">التفاصيل</span>
        <Link className="adm-chip" href={`/admin/stage/${stage.id}/sources`}>
          المصادر{sources.length ? ` ${ar(sources.length)}` : ""}
        </Link>
        <Link className="adm-chip" href={`/admin/stage/${stage.id}/questions`}>
          الكويز
        </Link>
        <Link className="adm-chip" href={`/admin/stages/${stage.id}/preview`} style={{ marginInlineStart: "auto" }}>
          معاينة كطالب
        </Link>
      </div>

      {saved ? <div className="adm-banner">اتحفظ.</div> : null}
      {error ? <div className="adm-banner">{error}</div> : null}

      <div className="adm adm--stats">
        <section className="me-card">
          <form action={saveStageDetailsAction} className="adm-form">
            <input type="hidden" name="id" value={stage.id} />

            <label className="adm-form__row">
              <span>اسم المرحلة</span>
              <input className="input" name="name_ar" defaultValue={stage.name_ar} required />
            </label>

            <label className="adm-form__row">
              <span>ليه المرحلة دي؟ (بيظهر للطالب)</span>
              <textarea className="input" name="why_ar" rows={3} defaultValue={stage.why_ar ?? ""} />
            </label>

            <label className="adm-form__row">
              <span>إيه اللي هيعرف يعمله بعدها؟</span>
              <textarea className="input" name="outcome_ar" rows={3} defaultValue={stage.outcome_ar ?? ""} />
            </label>

            <label className="adm-form__row">
              <span>معايير المشروع (سطر لكل معيار)</span>
              <textarea className="input" name="criteria" rows={4} defaultValue={criteria.join("\n")} />
            </label>

            <label className="adm-form__row">
              <span>وصف المشروع</span>
              <textarea className="input" name="project_brief_ar" rows={2} defaultValue={stage.project_brief_ar ?? ""} />
            </label>

            <div className="adm-form__grid">
              <label className="adm-form__row">
                <span>الترتيب</span>
                <input className="input" name="ord" type="number" defaultValue={stage.ord} min={1} max={stageCount} />
              </label>
              <label className="adm-form__row">
                <span>الوقت المتوقع (بالدقايق)</span>
                <input className="input" name="est_minutes" type="number" defaultValue={stage.est_minutes ?? ""} />
              </label>
            </div>

            <p className="me-empty">
              مجموع أوقات المصادر المربوطة: {sourcesMinutes ? minutesLabel(sourcesMinutes) : "لسه مفيش مصادر مربوطة"}.
            </p>

            <div className="adm-form__actions">
              <Link className="btn" href={`/admin/tracks/${stage.track_id}/stages`}>
                رجوع للمراحل
              </Link>
              <button className="btn btn--primary" type="submit">
                حفظ
              </button>
            </div>
          </form>
          <p className="me-empty">
            «صورة المرحلة» و«حفظ كمسودة» اللي في التصميم مش موجودين في الداتا: مفيش عمود صورة للمرحلة، والنشر عندنا على المسار كله مش على المرحلة.
          </p>
        </section>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">معايير المشروع (الشيك اللي بيتراجع بيه)</h2>
          </div>
          {criteria.length ? (
            <ul className="adm-checklist adm-checklist--teal">
              {criteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="me-empty">المرحلة دي مش متحدد لها معايير مشروع لسه.</p>
          )}
          <p className="me-empty">
            أسباب الرفض الجاهزة اللي في التصميم مش موجودة في الداتا، فمش هحط أسباب مش حقيقية. لو عايزتها محتاجة جدول صغير للأسباب.
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">أفكار المشروع (٣ بالكتير)</h2>
          </div>
          <form action={saveProjectIdeasAction} className="stack">
            <input type="hidden" name="stageId" value={stage.id} />
            {[1, 2, 3].map((index) => {
              const idea = ideas[index - 1];
              return (
                <div key={index} className="adm-row adm-row--tight" style={{ display: "block" }}>
                  <label className="label">فكرة {ar(index)} — العنوان</label>
                  <input className="input" name={`idea${index}_title`} defaultValue={idea?.title ?? ""} />
                  <label className="label" style={{ marginTop: 6 }}>المطلوب منك في الفكرة دي</label>
                  <textarea className="input" name={`idea${index}_requirement`} rows={2} defaultValue={idea?.requirement ?? ""} />
                  <label className="label" style={{ marginTop: 6 }}>خطواتها (سطر لكل خطوة)</label>
                  <textarea
                    className="input"
                    name={`idea${index}_steps`}
                    rows={3}
                    defaultValue={(idea?.steps ?? []).join("\n")}
                  />
                </div>
              );
            })}
            <button className="btn btn--primary btn--sm" type="submit">احفظ الأفكار</button>
          </form>
        </section>

      </div>
    </div>
  );
}
