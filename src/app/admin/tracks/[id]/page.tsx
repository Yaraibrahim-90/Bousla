import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createStageAction,
  deleteStageAction,
  deleteTrackAction,
  updateStageAction,
  updateTrackAction,
} from "@/app/actions/admin";
import { getStages, requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

export default async function EditTrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("tracks").select("*").eq("id", id).maybeSingle();
  const track = data as
    | {
        id: string;
        name_ar: string;
        slug: string;
        summary_ar: string | null;
        is_published: boolean;
        sort: number;
        color: string | null;
        cover_url: string | null;
      }
    | null;
  if (!track) notFound();
  const stages = await getStages(supabase, track.id);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{track.name_ar}</h1>
        <p className="page-sub" dir="ltr">{track.slug}</p>
      </div>

      <div className="adm-bar">
        <Link className="btn btn--sm" href={`/admin/tracks/${track.id}/stages`}>المراحل</Link>
        <Link className="btn btn--sm" href={`/admin/tracks`}>كل المسارات</Link>
        <Link className="btn btn--sm" href={stages[0] ? `/admin/stages/${stages[0].id}/preview` : `/admin/tracks/${track.id}/stages`}>معاينة كطالب</Link>
      </div>

      <section className="me-card">
        <div className="me-card__head"><h2 className="me-card__title">بيانات المسار</h2></div>
        <form action={updateTrackAction} className="adm-form">
          <input type="hidden" name="id" value={track.id} />
          <label className="adm-form__row"><span>الاسم</span><input className="input" name="name_ar" defaultValue={track.name_ar} /></label>
          <label className="adm-form__row"><span>الترتيب</span><input className="input" name="sort" type="number" defaultValue={track.sort} /></label>
          <label className="adm-form__row"><span>الوصف</span><input className="input" name="summary_ar" defaultValue={track.summary_ar ?? ""} /></label>
          <label className="adm-form__row">
            <span>لون المسار</span>
            <div className="stg-days" style={{ alignItems: "center" }}>
              {["#f28c28", "#1e7a66", "#ffe2b8", "#f3e3c6", "#6b5b4b"].map((hex) => (
                <label key={hex} className="adm-chip" style={{ cursor: "pointer", gap: 5 }}>
                  <input type="radio" name="color" value={hex} defaultChecked={(track.color ?? "").toLowerCase() === hex} />
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: hex, border: "1px solid #33200f", display: "inline-block" }} />
                  <span dir="ltr">{hex}</span>
                </label>
              ))}
            </div>
          </label>
          <label className="adm-form__row"><span>صورة الغلاف (لينك)</span><input className="input" name="cover_url" dir="ltr" defaultValue={track.cover_url ?? ""} placeholder="https://..." /></label>
          <label className="tiny" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" name="is_published" defaultChecked={track.is_published} /> منشور
          </label>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn--primary" type="submit">احفظ</button>
          </div>
        </form>
      </section>

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head">
          <h2 className="me-card__title">المراحل</h2>
          <span className="pill pill--sm">{countAr(stages.length, nouns.stage)}</span>
        </div>
        <table className="adm-table">
          <thead>
            <tr><th>#</th><th>المرحلة</th><th>دقايق</th><th>مصادر</th><th>أدوات</th></tr>
          </thead>
          <tbody>
            {stages.map((stage) => (
              <tr key={stage.id}>
                <td>{ar(stage.ord)}</td>
                <td>{stage.name_ar}</td>
                <td>{stage.est_minutes ? ar(stage.est_minutes) : "—"}</td>
                <td>
                  <Link className="btn btn--sm" href={`/admin/stage/${stage.id}/sources`}>مصادرها</Link>{" "}
                  <Link className="btn btn--sm" href={`/admin/stage/${stage.id}/questions`}>أسئلتها</Link>
                </td>
                <td>
                  <form action={deleteStageAction} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={stage.id} />
                    <input type="hidden" name="track_id" value={track.id} />
                    <input type="hidden" name="confirm" value="on" />
                    <button className="btn btn--sm" type="submit">امسح</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head"><h2 className="me-card__title">مرحلة جديدة</h2></div>
        <form action={createStageAction} className="adm-form">
          <input type="hidden" name="track_id" value={track.id} />
          <label className="adm-form__row"><span>اسم المرحلة</span><input className="input" name="name_ar" required /></label>
          <label className="adm-form__row"><span>الترتيب</span><input className="input" name="ord" type="number" defaultValue={stages.length + 1} /></label>
          <label className="adm-form__row"><span>ليه المرحلة دي</span><input className="input" name="why_ar" /></label>
          <label className="adm-form__row"><span>تقدر تعمل إيه بعدها</span><input className="input" name="outcome_ar" /></label>
          <label className="adm-form__row"><span>المطلوب في المشروع</span><input className="input" name="project_brief_ar" /></label>
          <label className="adm-form__row"><span>معايير القبول (سطر لكل معيار)</span><textarea className="textarea" name="criteria" rows={3} /></label>
          <label className="adm-form__row"><span>دقايق تقديرية</span><input className="input" name="est_minutes" type="number" /></label>
          <div><button className="btn btn--primary" type="submit">اعمل المرحلة</button></div>
        </form>
      </section>

      {stages.length ? (
        <section className="me-card" style={{ marginTop: 12 }}>
          <div className="me-card__head"><h2 className="me-card__title">تعديل مرحلة</h2></div>
          {stages.map((stage) => (
            <details key={stage.id} style={{ marginTop: 10 }}>
              <summary className="small bold" style={{ cursor: "pointer" }}>{`${ar(stage.ord)} — ${stage.name_ar}`}</summary>
              <form action={updateStageAction} className="adm-form" style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={stage.id} />
                <label className="adm-form__row"><span>الاسم</span><input className="input" name="name_ar" defaultValue={stage.name_ar} /></label>
                <label className="adm-form__row"><span>الترتيب</span><input className="input" name="ord" type="number" defaultValue={stage.ord} /></label>
                <label className="adm-form__row"><span>ليه</span><input className="input" name="why_ar" defaultValue={stage.why_ar ?? ""} /></label>
                <label className="adm-form__row"><span>النتيجة</span><input className="input" name="outcome_ar" defaultValue={stage.outcome_ar ?? ""} /></label>
                <label className="adm-form__row"><span>المشروع</span><input className="input" name="project_brief_ar" defaultValue={stage.project_brief_ar ?? ""} /></label>
                <label className="adm-form__row"><span>المعايير</span><textarea className="textarea" name="criteria" rows={3} defaultValue={stage.project_criteria.join("\n")} /></label>
                <label className="adm-form__row"><span>دقايق</span><input className="input" name="est_minutes" type="number" defaultValue={stage.est_minutes ?? ""} /></label>
                <div><button className="btn" type="submit">احفظ المرحلة</button></div>
              </form>
            </details>
          ))}
        </section>
      ) : null}

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head"><h2 className="me-card__title">حذف المسار</h2></div>
        <form action={deleteTrackAction} className="row" style={{ gap: 8, alignItems: "center", marginTop: 8 }}>
          <input type="hidden" name="id" value={track.id} />
          <label className="tiny muted" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" name="confirm" /> متأكد إنك عايز تمسح المسار ومراحله
          </label>
          <button className="btn btn--sm" type="submit">امسح المسار</button>
        </form>
      </section>
    </div>
  );
}
