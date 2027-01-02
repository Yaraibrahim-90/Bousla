import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, getStageSources } from "@/lib/data";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";

const TYPE_LABELS: Record<string, string> = {
  video: "فيديو",
  video_playlist: "قايمة فيديوهات",
  course: "كورس",
  book: "كتاب",
  article: "مقال",
  practice: "تدريب",
};
const LANG_LABELS: Record<string, string> = { ar: "عربي", en: "إنجليزي" };

export default async function AdminStagePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: stageRow } = await supabase
    .from("stages")
    .select("id, track_id, ord, name_ar, why_ar, outcome_ar, est_minutes")
    .eq("id", id)
    .maybeSingle();
  const stage = stageRow as { id: string; track_id: string; ord: number; name_ar: string; why_ar: string | null; outcome_ar: string | null; est_minutes: number | null } | null;
  if (!stage) notFound();

  const { data: trackRow } = await supabase.from("tracks").select("id, name_ar, slug, is_published").eq("id", stage.track_id).maybeSingle();
  const track = trackRow as { id: string; name_ar: string; slug: string; is_published: boolean } | null;

  const { data: stageRows } = await supabase.from("stages").select("id").eq("track_id", stage.track_id);
  const stageCount = (stageRows ?? []).length;

  const sources = await getStageSources(supabase, stage.id);
  const sourceIds = sources.map((row) => row.source_id);
  const { data: partRows } = sourceIds.length
    ? await supabase.from("source_parts").select("source_id").in("source_id", sourceIds)
    : { data: [] as { source_id: string }[] };
  const parts = (partRows ?? []) as { source_id: string }[];

  const defaults = sources.filter((row) => row.is_default);
  const prefLang: string | null = null; // no language on the profile yet: never guess for the student
  const preferred = prefLang ? defaults.find((row) => row.source?.lang === prefLang) ?? null : null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">معاينة كطالب</h1>
        <p className="page-sub">
          {[track?.name_ar, `المرحلة ${ar(stage.ord)}`, track?.is_published ? "منشورة" : "مسودة"].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="adm-banner">
        معاينة كطالب — دي شاشة المرحلة زي ما الطالب هيشوفها.{track?.is_published ? "" : " المرحلة مسودة، مش ظاهرة لحد."}
      </div>

      <section className="me-card">
        <div className="adm-prev-head">
          <div className="adm-prev-head__copy">
            <div className="adm-row__title">{stage.name_ar}</div>
            <div className="adm-row__meta">
              {track?.name_ar ? `${track.name_ar} · المرحلة ${ar(stage.ord)} من ${ar(stageCount)}` : ""}
            </div>
            <p className="adm-prev-head__why">{stage.why_ar || stage.outcome_ar || "المرحلة دي من غير وصف لسه."}</p>
          </div>
          <div className="adm-prev-head__time">
            <span className="adm-prev-head__label">الوقت المتوقع</span>
            <span className="adm-prev-head__value">{stage.est_minutes ? minutesLabel(stage.est_minutes) : "لسه"}</span>
          </div>
        </div>
      </section>

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head">
          <h2 className="me-card__title">مصادر المرحلة — {sources.length ? ar(sources.length) : "لسه"}</h2>
        </div>
        {sources.length ? (
          <div className="adm-list">
            {sources.map((row) => {
              const source = row.source!;
              const partsCount = parts.filter((p) => p.source_id === source.id).length;
              const meta = [
                TYPE_LABELS[source.type] ?? source.type,
                partsCount ? countAr(partsCount, nouns.part) : null,
                LANG_LABELS[source.lang] ?? source.lang,
                source.total_minutes ? minutesLabel(source.total_minutes) : null,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <div className="adm-row" key={row.id}>
                  <span className="adm-play">▶</span>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{source.title_ar}</div>
                    <div className="adm-row__meta">{meta}</div>
                  </div>
                  {row.is_default ? (
                    <span className="adm-pill adm-pill--review">
                      افتراضي · {LANG_LABELS[source.lang] ?? source.lang}
                    </span>
                  ) : (
                    <Link className="adm-chip" href={`/app/stage/${stage.id}?source=${source.id}`}>
                      اختار
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="me-empty">المرحلة دي مفيهاش مصادر لسه.</p>
        )}

        {preferred ? (
          <Link className="btn btn--primary adm-wide-btn" href={`/app/stage/${stage.id}?source=${preferred.source_id}`}>
            يلا نبدأ بالمصدر الافتراضي
          </Link>
        ) : defaults.length ? (
          <p className="me-empty">
            {defaults.length === 1
              ? "الطالب بيبدأ بالمصدر الافتراضي الوحيد."
              : `عندك ${defaults.map((row) => `افتراضي ${LANG_LABELS[row.source?.lang ?? ""] ?? row.source?.lang}`).join(" و")} — والطالب بيختار بنفسه. لغة الطالب مش متسجلة، فالصفحة مش بتخمّن.`}
          </p>
        ) : null}
      </section>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href={`/admin/tracks/${stage.track_id}/stages`}>
          رجوع للمراحل
        </Link>
      </div>
    </div>
  );
}
