import Link from "next/link";
import { notFound } from "next/navigation";
import { addStageSourceAction, removeStageSourceAction, setDefaultSourceAction } from "@/app/actions/admin";
import { getSourceLibrary, getStageById, getStageSources, getTrackById, requireAdmin } from "@/lib/data";
import { ar, countAr, LANG_LABEL, minutesLabel, nouns, SOURCE_TYPE_LABEL } from "@/lib/format";

export default async function AdminStageSourcesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; type?: string; lang?: string; saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const { q = "", type = "all", lang = "all" } = await searchParams;
  const { supabase } = await requireAdmin();

  const stage = await getStageById(supabase, id);
  if (!stage) notFound();
  const track = await getTrackById(supabase, stage.track_id);
  const links = await getStageSources(supabase, stage.id);
  const library = await getSourceLibrary(supabase);
  const linkedIds = new Set(links.map((link) => link.source_id));

  const { data: stageRows } = await supabase.from("stages").select("id").eq("track_id", stage.track_id);
  const stageCount = (stageRows ?? []).length;

  const { data: partRows } = await supabase.from("source_parts").select("source_id");
  const parts = (partRows ?? []) as { source_id: string }[];

  const needle = q.trim().toLowerCase();
  const available = library
    .filter((source) => !linkedIds.has(source.id))
    .filter((source) => (type === "all" ? true : source.type === type))
    .filter((source) => (lang === "all" ? true : source.lang === lang))
    .filter((source) => (needle ? source.title_ar.toLowerCase().includes(needle) : true));

  const meta = (source: { id: string; type: string; lang: string; total_minutes: number | null }) => {
    const partsCount = parts.filter((p) => p.source_id === source.id).length;
    return [
      SOURCE_TYPE_LABEL[source.type] ?? source.type,
      partsCount ? countAr(partsCount, nouns.part) : null,
      LANG_LABEL[source.lang] ?? source.lang,
      source.total_minutes ? minutesLabel(source.total_minutes) : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  const chip = (label: string, href: string, on: boolean) => (
    <Link className={`adm-chip${on ? " adm-chip--on" : ""}`} href={href}>
      {label}
    </Link>
  );
  const base = `/admin/stage/${stage.id}/sources`;
  const qs = (next: { q?: string; type?: string; lang?: string }) => {
    const params2 = new URLSearchParams();
    const merged = { q, type, lang, ...next };
    if (merged.q) params2.set("q", merged.q);
    if (merged.type && merged.type !== "all") params2.set("type", merged.type);
    if (merged.lang && merged.lang !== "all") params2.set("lang", merged.lang);
    const s = params2.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مصادر المرحلة</h1>
        <p className="page-sub">
          {[track?.name_ar, `المرحلة ${ar(stage.ord)} من ${ar(stageCount)}`].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="adm-filters">
        <Link className="btn btn--primary btn--sm" href="/admin/sources">
          + مصدر جديد للمكتبة
        </Link>
        <span className="adm-chip" style={{ marginInlineStart: "auto" }}>
          {links.length ? countAr(links.length, nouns.source) : "لسه"}
        </span>
      </div>

      <div className="adm adm--stats">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">مصادر المرحلة (اللي الطالب هيشوفها)</h2>
          </div>
          {links.length ? (
            <div className="adm-list">
              {links.map((link, index) => (
                <div className="adm-row adm-row--tight" key={link.id}>
                  <span className="adm-row__num">{ar(index + 1)}</span>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{link.source?.title_ar}</div>
                    <div className="adm-row__meta">{link.source ? meta(link.source) : ""}</div>
                  </div>
                  <div className="adm-row__actions">
                    {link.is_default ? (
                      <span className="adm-pill adm-pill--active">
                        افتراضي · {LANG_LABEL[link.source?.lang ?? "ar"] ?? ""}
                      </span>
                    ) : (
                      <form action={setDefaultSourceAction}>
                        <input type="hidden" name="stage_id" value={stage.id} />
                        <input type="hidden" name="stage_source_id" value={link.id} />
                        <button className="adm-chip" type="submit">
                          خليه افتراضي
                        </button>
                      </form>
                    )}
                    <form action={removeStageSourceAction}>
                      <input type="hidden" name="stage_id" value={stage.id} />
                      <input type="hidden" name="stage_source_id" value={link.id} />
                      <button className="adm-chip" type="submit">
                        شيل
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">لسه مفيش مصادر مربوطة بالمرحلة دي. ضيف من المكتبة اللي على الشمال.</p>
          )}
          <p className="me-empty">
            اللي عليه «افتراضي» هو اللي الطالب بيبدأ منه أول ما يفتح المرحلة، والباقي بيفتكر منه هو نفسه.
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">مكتبة المصادر المعتمدة</h2>
          </div>

          <form method="get" className="adm-filters" style={{ marginTop: 0 }}>
            <input className="adm-search" name="q" defaultValue={q} placeholder="دور في المكتبة بالاسم…" />
            {type !== "all" ? <input type="hidden" name="type" value={type} /> : null}
            {lang !== "all" ? <input type="hidden" name="lang" value={lang} /> : null}
          </form>

          <div className="adm-filters">
            {chip("الكل", qs({ type: "all", lang: "all" }), type === "all" && lang === "all")}
            {chip("فيديو", qs({ type: "video_playlist" }), type === "video_playlist")}
            {chip("كتاب", qs({ type: "book" }), type === "book")}
            {chip("تمارين", qs({ type: "exercise" }), type === "exercise")}
            {chip("عربي", qs({ lang: "ar" }), lang === "ar")}
            {chip("إنجليزي", qs({ lang: "en" }), lang === "en")}
          </div>

          {available.length ? (
            <div className="adm-list">
              {available.map((source) => (
                <div className="adm-row adm-row--tight" key={source.id}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{source.title_ar}</div>
                    <div className="adm-row__meta">{meta(source)}</div>
                  </div>
                  <div className="adm-row__actions">
                    <form action={addStageSourceAction}>
                      <input type="hidden" name="stage_id" value={stage.id} />
                      <input type="hidden" name="source_id" value={source.id} />
                      <button className="adm-chip" type="submit">
                        ضيف للمرحلة
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">
              {needle || type !== "all" || lang !== "all"
                ? "مفيش مصدر في المكتبة بالفلتر دا."
                : "كل مصادر المكتبة مربوطة بالمرحلة دي."}
            </p>
          )}

          <p className="me-empty">
            المكتبة هي كل المصادر اللي اتعتمدت مرة واحدة. أي مصدر بتضيفه هنا بيبقى متاح لكل المراحل، فمش بتكرره.
          </p>
        </section>
      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href={`/admin/tracks/${stage.track_id}/stages`}>
          رجوع للمراحل
        </Link>
        <Link className="adm-chip" href={`/admin/stages/${stage.id}/preview`}>
          معاينة كطالب
        </Link>
      </div>
    </div>
  );
}
