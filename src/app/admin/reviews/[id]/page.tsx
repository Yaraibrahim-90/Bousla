import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { reviewProjectFullAction } from "@/app/actions/admin";
import { ar, countAr, nouns } from "@/lib/format";

type ProjectFull = {
  id: string;
  status: string;
  stage_id: string;
  user_id: string;
  submitted_at: string | null;
  file_url: string | null;
  note: string | null;
  review_note: string | null;
  criteria_results: Record<string, boolean> | null;
  before_url: string | null;
  after_url: string | null;
};

function sinceLabel(iso: string | null): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / (60 * 60 * 1000));
  if (hours < 1) return "من شوية";
  if (hours < 24) return `من ${ar(hours)} ساعة`;
  const days = Math.floor(hours / 24);
  return `من ${countAr(days, nouns.day)}`;
}

function dateLabel(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminReviewProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; nocriteria?: string; error?: string }>;
}) {
  const { id } = await params;
  const { saved, nocriteria, error } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: projectRow } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!projectRow) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">المراجعات</h1>
          <p className="page-sub">لسه مفيش مراجعات</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">مفيش مراجعة بالرقم ده</p>
          <p className="empty-box__body">أول ما طالب يسلّم مشروع، هتلاقيه في طابور المراجعات.</p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn btn--primary" href="/admin/reviews">
              طابور المراجعات
            </Link>
          </p>
        </div>
      </div>
    );
  }
  const project = projectRow as ProjectFull;

  const { data: stageRow } = await supabase
    .from("stages")
    .select("id, ord, name_ar, track_id, project_criteria")
    .eq("id", project.stage_id)
    .maybeSingle();
  const stage = stageRow as { id: string; ord: number; name_ar: string; track_id: string; project_criteria: string[] | null } | null;

  const { data: trackRow } = stage
    ? await supabase.from("tracks").select("id, name_ar").eq("id", stage.track_id).maybeSingle()
    : { data: null };
  const track = trackRow as { id: string; name_ar: string } | null;

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, name, email")
    .eq("id", project.user_id)
    .maybeSingle();
  const student = profileRow as { id: string; name: string | null; email: string | null } | null;

  const criteria = Array.isArray(stage?.project_criteria) ? stage!.project_criteria : [];
  const results = project.criteria_results ?? {};
  const decisionLabel =
    project.status === "approved"
      ? "اتقبل"
      : project.status === "changes"
        ? "محتاج تعديل"
        : project.status === "rejected"
          ? "مرفوض"
          : "مستني مراجعة";

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مراجعة مشروع</h1>
        <p className="page-sub">
          {[track?.name_ar, stage ? `المرحلة ${ar(stage.ord)}: ${stage.name_ar}` : null].filter(Boolean).join(" · ")}
        </p>
      </div>

      {saved ? <div className="adm-banner">المراجعة اتحفظت — الحالة دلوقتي: {decisionLabel}.</div> : null}
      {nocriteria ? (
        <div className="adm-banner">الحالة والملاحظة اتحفظوا، لكن تقييم المعايير مش بيتحفظ لأن عمود criteria_results لسه مش موجود في الداتابيز.</div>
      ) : null}
      {error ? <div className="adm-banner">مش اتحفظ: {error}</div> : null}

      <div className="adm adm--stats">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">شغل الطالب</h2>
          </div>

          <div className="adm-list">
            <div className="adm-row adm-row--tight">
              <div className="adm-row__body">
                <div className="adm-row__meta">اللينك</div>
                {project.file_url ? (
                  <a className="adm-drop__link" href={project.file_url} target="_blank" rel="noreferrer" dir="ltr">
                    {project.file_url}
                  </a>
                ) : (
                  <div className="adm-row__title">مفيش لينك</div>
                )}
              </div>
            </div>
            <div className="adm-row adm-row--tight">
              <div className="adm-row__body">
                <div className="adm-row__meta">ملاحظة الطالب</div>
                <div className="adm-row__title">{project.note || "مفيش ملاحظة"}</div>
              </div>
            </div>
          </div>

          <div className="adm-prev-head" style={{ marginTop: 14 }}>
            <div className="adm-prev-head__copy">
              <div className="adm-row__title">{student?.name || student?.email || "طالب"}</div>
              <div className="adm-row__meta">
                {[track?.name_ar, stage ? `المرحلة ${ar(stage.ord)}` : null, project.submitted_at ? `اتسلم ${dateLabel(project.submitted_at)}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
            <span className={`adm-pill adm-pill--${project.status === "pending" ? "review" : "active"}`}>{decisionLabel}</span>
          </div>
        </section>

        <section className="me-card">
          <form action={reviewProjectFullAction} className="adm-form">
            <input type="hidden" name="projectId" value={project.id} />

            <div className="me-card__head">
              <h2 className="me-card__title">المعايير</h2>
            </div>

            {criteria.length ? (
              <div className="adm-list">
                {criteria.map((item) => {
                  const current = results[item];
                  return (
                    <div className="adm-row adm-row--tight" key={item}>
                      <div className="adm-row__body">
                        <div className="adm-row__title">{item}</div>
                      </div>
                      <label className="adm-chip" style={{ cursor: "pointer" }}>
                        <input
                          type="radio"
                          name={`criterion:${item}`}
                          value="yes"
                          defaultChecked={current === true}
                          style={{ marginInlineEnd: 4 }}
                        />
                        ✓
                      </label>
                      <label className="adm-chip" style={{ cursor: "pointer" }}>
                        <input
                          type="radio"
                          name={`criterion:${item}`}
                          value="no"
                          defaultChecked={current === false}
                          style={{ marginInlineEnd: 4 }}
                        />
                        ✗
                      </label>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="me-empty">المرحلة دي مش معرفة فيها معايير للمشروع لسه — تكتبيها من صفحة المرحلة، وبعدها المعايير تظهر هنا بند بند.</p>
            )}

            <label className="adm-form__row">
              <span>ملاحظاتك للطالب</span>
              <textarea className="input" name="review_note" rows={4} defaultValue={project.review_note ?? ""} placeholder="اكتب هنا اللي محتاج يتعدل أو اللي عجبك…" />
            </label>

            <div className="adm-form__actions">
              <button className="btn btn--ghost" name="decision" value="changes" type="submit">
                محتاج تعديل
              </button>
              <button className="btn btn--primary" name="decision" value="approve" type="submit">
                اقبل
              </button>
            </div>
            <p className="me-empty">لو «محتاج تعديل»: الطالب بيشوف ملاحظتك ويسلم تاني. «اقبل» بيدّي شارة «مشروع مقبول» مرة واحدة للطالب.</p>
          </form>
        </section>
      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href="/admin/reviews">
          رجوع للمراجعات
        </Link>
      </div>
    </div>
  );
}
