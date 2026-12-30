import Link from "next/link";
import { notFound } from "next/navigation";
import { chooseSourceAction } from "@/app/actions/study";
import {
  getActiveEnrollment,
  getProfile,
  getSourceParts,
  getStageById,
  getStageProgress,
  getStageSources,
  getStages,
  getTrackById,
  requireUser,
} from "@/lib/data";
import { ar, countAr, LANG_LABEL, minutesLabel, nouns, SOURCE_TYPE_LABEL } from "@/lib/format";

export default async function ChangeSourcePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ source?: string; error?: string }>;
}) {
  const { id } = await params;
  const { source: sourceParam = "", error } = await searchParams;
  void sourceParam;
  const { supabase, user } = await requireUser();

  const stage = await getStageById(supabase, id);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const stages = track ? await getStages(supabase, track.id) : [];
  const links = await getStageSources(supabase, stage.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);
  const profile = await getProfile(supabase, user.id);
  const progress = enrollment ? await getStageProgress(supabase, enrollment.id) : [];
  const stageProgress = progress.find((row) => row.stage_id === stage.id) ?? null;

  const currentId =
    links.find((row) => row.source_id === stageProgress?.chosen_source_id)?.source_id ??
    links.find((row) => row.is_default)?.source_id ??
    links[0]?.source_id ??
    "";

  const partsBySource = new Map<string, number>();
  for (const link of links) {
    const parts = await getSourceParts(supabase, link.source_id);
    partsBySource.set(link.source_id, parts.length);
  }

  const meta = (index: number) => {
    const link = links[index];
    const partCount = partsBySource.get(link.source_id) ?? 0;
    return [
      SOURCE_TYPE_LABEL[link.source?.type ?? ""] ?? "مصدر",
      partCount ? countAr(partCount, nouns.part) : null,
      LANG_LABEL[link.lang ?? link.source?.lang ?? ""] ?? null,
      link.source?.total_minutes ? minutesLabel(link.source.total_minutes) : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">تغيير المصدر</h1>
        <p className="page-sub">{[track?.name_ar, `المرحلة ${ar(stage.ord)}`].filter(Boolean).join(" · ")}</p>
      </div>

      <div className="adm-banner">تقدر تغيّر المصدر في أي وقت — اختار اللي يناسبك.</div>
      {error === "confirm" ? (
        <div className="adm-banner">قبل ما تغيّر، علّم على المربع اللي تحت عشان تعرف إيه اللي هيتغير.</div>
      ) : null}

      <section className="me-card">
        <div className="adm-prev-head">
          <div className="adm-prev-head__copy">
            <div className="adm-row__title">{stage.name_ar}</div>
            <div className="adm-row__meta">
              {[track?.name_ar, `المرحلة ${ar(stage.ord)} من ${ar(stages.length)}`].filter(Boolean).join(" · ")}
            </div>
          </div>
          <div>
            <div className="adm-row__meta">الوقت اللي حددته</div>
            <div className="adm-row__title">
              {minutesLabel(profile?.daily_minutes ?? 30)} في اليوم · {countAr(profile?.days_per_week ?? 5, nouns.day)} في الأسبوع
            </div>
          </div>
        </div>
      </section>

      <div className="adm adm--stats" style={{ marginTop: 12 }}>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">إيه اللي بيتغيّر</h2>
          </div>
          <ul className="adm-checklist adm-checklist--teal">
            <li>المصدر اللي بتدرس منه بس.</li>
            <li>الأيام بتتقسم على مدة المصدر الجديد.</li>
          </ul>
          <p className="me-empty">المراحل اللي خلصتها بتفضل زي ما هي — التغيير بيمس المصدر والأيام اللي جاية بس.</p>

          <div className="me-card__head" style={{ marginTop: 14 }}>
            <h2 className="me-card__title">ولو مفيش مصدر عاجبه؟</h2>
          </div>
          <p className="me-empty">
            المصادر مختارة للمرحلة دي بالذات. لو كلهم مش مناسبين، اكتبلنا واقترح مصدر، وإحنا نراجعه ونضيفه.
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">مصادر المرحلة — اختار اللي يناسبك</h2>
          </div>

          {links.length ? (
            <form action={chooseSourceAction} className="adm-form">
              <input type="hidden" name="stageId" value={stage.id} />
              <input type="hidden" name="requireConfirm" value="1" />
              <div className="adm-list">
                {links.map((link, index) => {
                  const isCurrent = link.source_id === currentId;
                  return (
                    <label className="adm-row adm-row--tight" key={link.source_id} style={{ cursor: "pointer" }}>
                      <input
                        type="radio"
                        name="sourceId"
                        value={link.source_id}
                        defaultChecked={isCurrent}
                        style={{ marginInlineEnd: 8 }}
                      />
                      <div className="adm-row__body">
                        <div className="adm-row__title">{link.source?.title_ar ?? "مصدر"}</div>
                        <div className="adm-row__meta">{meta(index)}</div>
                      </div>
                      <span className={`adm-pill${isCurrent ? " adm-pill--active" : ""}`}>
                        {isCurrent ? "بتدرس معاه" : "اختار ده"}
                      </span>
                    </label>
                  );
                })}
              </div>

              <label className="adm-chip" style={{ cursor: "pointer", marginTop: 10 }}>
                <input type="checkbox" name="confirm" style={{ marginInlineEnd: 6 }} />
                فاهم إن تغيير المصدر بيعيد ترتيب أيام المرحلة، وأي يوم خلصته في المرحلة دي هيتعاد على المصدر الجديد.
              </label>
              <p className="me-empty">
                لو غيّرت بعد ما بدأت: بنسألك بعدها — تكمّل من أول المصدر الجديد، ولا تكمّل من المكان اللي وقفت فيه؟
              </p>

              <div className="adm-form__actions">
                <Link className="btn" href={`/app/stage/${stage.id}`}>
                  إلغاء
                </Link>
                <button className="btn btn--primary" type="submit">
                  غير المصدر
                </button>
              </div>
            </form>
          ) : (
            <p className="me-empty">المرحلة دي مفيهاش مصادر لسه.</p>
          )}
        </section>
      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href={`/app/stage/${stage.id}/sources`}>
          كل المصادر بالتفاصيل
        </Link>
        <Link className="adm-chip" href={`/app/stage/${stage.id}`}>
          رجوع للمرحلة
        </Link>
      </div>
    </div>
  );
}
