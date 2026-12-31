import Link from "next/link";
import { notFound } from "next/navigation";
import { countAr, minutesLabel, nouns, SOURCE_TYPE_LABEL, LANG_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/data";
import { chooseLangSourceAction } from "@/app/actions/lang";
import { getChosenSource, getLanguageBySlug, getLevelByCode, getLevelStages } from "@/lib/lang";

type Filter = "all" | "video" | "book" | "ar" | "free";

export default async function LangSourcesPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; level: string; ord: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { slug, level: levelCode, ord } = await params;
  const { type } = await searchParams;
  const filter = (["all", "video", "book", "ar", "free"].includes(type ?? "") ? type : "all") as Filter;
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

  const { chosen, links } = await getChosenSource(supabase, stage.id);
  const matches = (kind: string, lang: string, free: boolean) => {
    if (filter === "all") return true;
    if (filter === "video") return kind === "video_playlist" || kind === "course";
    if (filter === "book") return kind === "book";
    if (filter === "ar") return lang === "ar";
    return free;
  };
  const shown = links.filter((l) => l.source && matches(l.source.type, l.source.lang, l.source.is_free));
  const books = shown.filter((l) => l.source?.type === "book");
  const videos = shown.filter((l) => l.source?.type === "video_playlist" || l.source?.type === "course");
  const sites = shown.filter((l) => l.source && !["book", "video_playlist", "course"].includes(l.source.type));

  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;
  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: "الكل" },
    { key: "video", label: "فيديو" },
    { key: "book", label: "كتب" },
    { key: "ar", label: "بالعربي" },
    { key: "free", label: "مجاني" },
  ];

  const SourceRow = ({ link }: { link: (typeof links)[number] }) => {
    const source = link.source!;
    const isChosen = chosen?.id === link.id;
    return (
      <form action={chooseLangSourceAction} className={`lng-src${isChosen ? " lng-src--peach" : ""}`}>
        <input type="hidden" name="stageId" value={stage.id} />
        <input type="hidden" name="sourceId" value={source.id} />
        <input type="hidden" name="back" value={base} />
        <div className="lng-src__main">
          <div className="lng-src__top">
            <span className="lng-src__t">{source.title_ar}</span>
            {isChosen ? <span className="lng-src__kind">المقترح</span> : null}
            <span className="lng-src__kind">{SOURCE_TYPE_LABEL[source.type] ?? source.type}</span>
          </div>
          <p className="lng-src__m">
            {[
              source.level,
              source.provider,
              source.total_minutes ? minutesLabel(source.total_minutes) : "",
              source.is_free ? "مجاني" : "",
              source.lang === "ar" ? LANG_LABEL.ar : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <span className="lng-src__pick">
          {isChosen ? "المختار" : "اختار"}
        </span>
      </form>
    );
  };

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">مصادر المرحلة {countAr(ordNum, nouns.stage).replace("مرحلة", "المرحلة")}</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · كتب وفيديو وتمارين
        </p>
      </div>

      <div className="filters">
        <div className="filters__pills">
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={chip.key === "all" ? base + "/sources" : `${base}/sources?type=${chip.key}`}
              className={`pill${filter === chip.key ? " pill--on" : ""}`}
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </div>

      {shown.length ? (
        <div className="lng-cols">
          <section className="lng-panel">
            <div className="lng-panel__head">
              <h2 className="lng-panel__title">كتب</h2>
              <span className="lng-count">{books.length ? `${countAr(books.length, nouns.source)} للمرحلة` : "لسه"}</span>
            </div>
            {books.map((link) => (
              <SourceRow key={link.id} link={link} />
            ))}
          </section>

          <section className="lng-panel">
            <div className="lng-panel__head">
              <h2 className="lng-panel__title">فيديو</h2>
              <span className="lng-count">{videos.length ? countAr(videos.length, nouns.source) : "لسه"}</span>
            </div>
            {videos.map((link) => (
              <SourceRow key={link.id} link={link} />
            ))}
            {sites.length ? (
              <>
                <div className="lng-panel__head" style={{ marginTop: 12 }}>
                  <h2 className="lng-panel__title">مواقع وتمارين</h2>
                </div>
                {sites.map((link) => (
                  <SourceRow key={link.id} link={link} />
                ))}
              </>
            ) : null}
          </section>
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">{links.length ? "مفيش مصادر بالفلتر ده" : "مفيش مصادر للمرحلة لسه"}</p>
          <p className="empty-box__body">
            {links.length ? "جرّب فلتر تاني." : "أول ما تنزل مصادر المرحلة هتلاقيها هنا، كل مصدر بنوعه وطوله."}
          </p>
        </div>
      )}

      <div className="lng-foot" style={{ marginTop: 12 }}>
        <span className="lng-foot__note">
          الكتب جزء أساسي في اللغات — كل مرحلة ليها صفحات محددة من كتاب. مش كتاب كامل.
        </span>
        <form action={chooseLangSourceAction}>
          <input type="hidden" name="stageId" value={stage.id} />
          <input type="hidden" name="sourceId" value={chosen?.source?.id ?? ""} />
          <input type="hidden" name="back" value={base} />
          <button className="btn btn--primary btn--sm" type="submit" disabled={!chosen}>
            اختار وكمّل
          </button>
        </form>
      </div>
    </>
  );
}
