import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, nouns } from "@/lib/format";
import { requireUser } from "@/lib/data";
import { getChosenSource, getLanguageBySlug, getLevelByCode, getLevelStages, getStageWords } from "@/lib/lang";

const WORD_FORMS = { one: "كلمة", two: "كلمتين", few: "كلمات", many: "كلمة" };

export default async function LangWordsPage({
  params,
}: {
  params: Promise<{ slug: string; level: string; ord: string }>;
}) {
  const { slug, level: levelCode, ord } = await params;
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

  const { chosen } = await getChosenSource(supabase, stage.id);
  const source = chosen?.source ?? null;
  const parts = source
    ? (((await supabase
        .from("source_parts")
        .select("id, ord, title")
        .eq("source_id", source.id)
        .order("ord", { ascending: true })).data ?? []) as {
        id: string;
        ord: number;
        title: string;
      }[])
    : [];
  const words = await getStageWords(supabase, stage.id);
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;
  const shownParts = parts.slice(0, 4);
  const rest = parts.slice(4);

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">كلمات المرحلة {ar(ordNum)}</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · بتتجمع لوحدها من الأجزاء
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero">
            <div className="lng-hero__top">
              <div>
                <h2 className="lng-hero__title">
                  كلمات المرحلة {ar(ordNum)} — {stage.name_ar}
                </h2>
                <p className="lng-hero__meta">
                  {words.length
                    ? `${countAr(words.length, WORD_FORMS)} اتجمعوا من ${countAr(parts.length, nouns.part)} (فيديو + كتاب)`
                    : "لسه مفيش كلمات — بتتجمع أول ما تخلص كل جزء"}
                </p>
              </div>
              <Link className="btn btn--sm" href={`${base}/sources`}>
                مصدر المرحلة
              </Link>
            </div>
          </section>

          {words.length ? (
            <>
              <div className="lng-words">
                {shownParts.map((part) => {
                  const own = words.filter((w) => w.part_id === part.id);
                  return (
                    <section key={part.id} className="lng-wordscol">
                      <div className="lng-wordscol__head">
                        <span>الجزء {ar(part.ord)}</span>
                        <span className="lng-count">{own.length ? countAr(own.length, WORD_FORMS) : "لسه"}</span>
                      </div>
                      {own.map((word) => (
                        <div key={word.id} className="lng-word">
                          <span className="lng-word__w">{word.word_foreign}</span>
                          <span>{word.meaning_ar}</span>
                          {word.source_kind ? (
                            <span className="lng-word__tag">{word.source_kind === "book" ? "كتاب" : "فيديو"}</span>
                          ) : null}
                        </div>
                      ))}
                    </section>
                  );
                })}
              </div>

              {rest.length ? (
                <section className="lng-wordscol lng-wordscol--empty">
                  <div className="lng-wordscol__head">
                    <span>الأجزاء {ar(rest[0].ord)}-{ar(rest[rest.length - 1].ord)}</span>
                  </div>
                  <p className="lng-note" style={{ marginTop: 6 }}>
                    الكلمات بتتضاف هنا لوحدها أول ما تخلص كل جزء.
                  </p>
                </section>
              ) : null}
            </>
          ) : (
            <div className="empty-box">
              <p className="empty-box__title">مفيش كلمات لسه</p>
              <p className="empty-box__body">كل كلمة بتتضاف لما تخلص الجزء اللي جت منه — فيديو ولا كتاب.</p>
            </div>
          )}
        </div>

        <aside className="trk__side">
          <div className="trk-card">
            <span className="trk-card__label">المراجعة</span>
            <p className="trk-card__body">
              {words.length
                ? `${countAr(words.length, WORD_FORMS)} لحد دلوقتي. بيتصفحوا لك بعد كل جزء، والكلمات المتكررة بتتشال لوحدها.`
                : "أول ما تخلص جزء، كلماته بتتضاف هنا للمراجعة."}
            </p>
          </div>
          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">ليه هنا؟</span>
            <p className="trk-card__body">
              كل كلمات المرحلة في مكان واحد، مش متبعثرة. والمراجعة بتاعة أي وقت.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
