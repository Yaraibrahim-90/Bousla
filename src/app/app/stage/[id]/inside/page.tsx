import Link from "next/link";
import { notFound } from "next/navigation";
import { getSourceParts, getStageById, getStageSources, getTrackById, requireUser } from "@/lib/data";
import { ar, countAr, LANG_LABEL, minutesLabel, nouns, partLabel, SOURCE_TYPE_LABEL } from "@/lib/format";

export default async function SourceInsidePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  const { id } = await params;
  const { source: sourceParam = "" } = await searchParams;
  const { supabase } = await requireUser();

  const stage = await getStageById(supabase, id);
  if (!stage) notFound();
  const track = await getTrackById(supabase, stage.track_id);
  const links = await getStageSources(supabase, stage.id);
  const link = links.find((row) => row.source_id === sourceParam) ?? links[0] ?? null;

  if (!link || !link.source) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">شوف إيه اللي جواه</h1>
          <p className="page-sub">{track?.name_ar ?? ""}</p>
        </div>
        <p className="me-empty">المرحلة دي مفيهاش مصادر لسه.</p>
        <Link className="btn" href={`/app/stage/${stage.id}`}>
          رجوع للمرحلة
        </Link>
      </div>
    );
  }

  const parts = await getSourceParts(supabase, link.source_id);
  const meta = [
    SOURCE_TYPE_LABEL[link.source.type] ?? link.source.type,
    parts.length ? countAr(parts.length, nouns.part) : null,
    LANG_LABEL[link.source.lang] ?? link.source.lang,
    link.source.total_minutes ? minutesLabel(link.source.total_minutes) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const totalMinutes = parts.reduce((sum, part) => sum + (part.minutes ?? 0), 0);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">شوف إيه اللي جواه</h1>
        <p className="page-sub">{[track?.name_ar, `المرحلة ${ar(stage.ord)}`].filter(Boolean).join(" · ")}</p>
      </div>

      <div className="adm-banner">بتشوف المصدر قبل ما تختاره — لو مش مناسب، ارجع واختار غيره.</div>

      <section className="me-card">
        <div className="adm-prev-head">
          <div className="adm-prev-head__copy">
            <div className="adm-row__title">{link.source.title_ar}</div>
            <div className="adm-row__meta">{meta}</div>
          </div>
          <Link className="btn btn--sm" href={`/app/stage/${stage.id}/sources`}>
            مش عاجبني، غير المصدر
          </Link>
        </div>
      </section>

      <div className="adm adm--stats" style={{ marginTop: 12 }}>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">المصدر ده مناسب ليا؟</h2>
          </div>
          <ul className="adm-checklist adm-checklist--teal">
            <li>{link.source.lang === "ar" ? "بيبدأ من الصفر بالعربي" : "بيبدأ من الصفر"}</li>
            <li>{totalMinutes ? `معاه ${minutesLabel(totalMinutes)} للمرحلة` : "الوقت مش محدد للمصدر دا"}</li>
            <li>{parts.length ? `${countAr(parts.length, nouns.part)} مقسمة خطوة خطوة` : "مفيش أجزاء متقسمة"}</li>
          </ul>
          <div className="me-card__head" style={{ marginTop: 14 }}>
            <h2 className="me-card__title">ولو مش عاجبه</h2>
          </div>
          <p className="me-empty">
            ارجع خطوة واختار مصدر تاني من المرحلة. عندك {countAr(links.length, nouns.source)} على نفس المرحلة، تقدر
            تختار اللي يناسبك وتبدأ.
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">
              إيه اللي جواه — {parts.length ? countAr(parts.length, nouns.part) : "لسه مفيش أجزاء"}
            </h2>
          </div>
          {parts.length ? (
            <div className="adm-list">
              {parts.map((part, index) => (
                <div className="adm-row adm-row--tight" key={part.id}>
                  <span className="adm-row__num">{ar(index + 1)}</span>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{partLabel(part.ord, part.title)}</div>
                    <div className="adm-row__meta">{part.minutes ? minutesLabel(part.minutes) : "من غير وقت"}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">المصدر دا مش متقسم أجزاء لسه.</p>
          )}
          <Link className="btn btn--primary adm-wide-btn" href={`/app/stage/${stage.id}?source=${link.source_id}`}>
            ابدأ من الجزء الأول
          </Link>
        </section>
      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href={`/app/stage/${stage.id}`}>
          رجوع للمرحلة
        </Link>
      </div>
    </div>
  );
}
