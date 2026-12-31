import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";
import { requireUser } from "@/lib/data";
import { getChosenSource, getLanguageBySlug, getLevelByCode, getLevelStages, getStageWords } from "@/lib/lang";

export default async function LangSkillsPage({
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
        .select("id, ord, title, minutes")
        .eq("source_id", source.id)
        .order("ord", { ascending: true })).data ?? []) as {
        id: string;
        ord: number;
        title: string;
        minutes: number | null;
      }[])
    : [];
  const words = await getStageWords(supabase, stage.id);
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;
  const totalMinutes = parts.reduce((sum, p) => sum + (p.minutes ?? 0), 0);

  const skills = [
    {
      key: "listen",
      icon: "🎧",
      title: "استماع",
      desc: "حوار قصير + فيديو الجزء",
      href: parts.length ? `${base}/part/${parts[0].ord}` : `${base}/sources`,
      cta: "الفيديو",
    },
    {
      key: "read",
      icon: "📖",
      title: "قراءة",
      desc: "صفحات الكتاب المحددة للمرحلة",
      href: `${base}/sources?type=book`,
      cta: "الكتاب",
    },
    {
      key: "write",
      icon: "✍️",
      title: "كتابة",
      desc: "٥ جمل عن نفسك في آخر كل جزء",
      href: `${base}/words`,
      cta: "دفتر الجزء",
    },
    {
      key: "speak",
      icon: "🎙",
      title: "تحدث",
      desc: "تسجيل دقيقة في مشروع المرحلة",
      href: `${base}/project`,
      cta: "المشروع",
    },
  ];

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">المرحلة {ar(ordNum)}: المهارات والكلمات</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · ٤ مهارات في مرحلة واحدة
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero lng-hero--white">
            <div className="lng-hero__top">
              <span className="lng-hero__kicker">
                {[
                  `المرحلة ${ar(ordNum)}`,
                  stage.name_ar,
                  parts.length ? countAr(parts.length, nouns.part) : "",
                  totalMinutes ? minutesLabel(totalMinutes) : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <span className="lng-count">المرحلة {ar(ordNum)}</span>
            </div>
          </section>

          <div className="lng-skills">
            {skills.map((skill) => (
              <article key={skill.key} className="lng-skill">
                <div className="lng-skill__icon">{skill.icon}</div>
                <h2 className="lng-skill__t">{skill.title}</h2>
                <p className="lng-skill__d">{skill.desc}</p>
                <Link className="lng-skill__go" href={skill.href}>
                  {skill.cta}
                </Link>
              </article>
            ))}
          </div>

          <section className="lng-panel">
            <div className="lng-panel__head">
              <h2 className="lng-panel__title">كلمات المرحلة</h2>
              <span className="lng-count">
                {words.length
                  ? countAr(words.length, { one: "كلمة", two: "كلمتين", few: "كلمات", many: "كلمة" })
                  : "لسه"}
              </span>
            </div>
            <p className="lng-note" style={{ textAlign: "right", marginTop: 6 }}>
              بتتجمع من الفيديو والكتاب لنفس الجزء
            </p>
            {words.length ? (
              <div className="lng-words" style={{ marginTop: 8 }}>
                {words.slice(0, 12).map((word) => (
                  <div key={word.id} className="lng-word">
                    <span className="lng-word__w">{word.word_foreign}</span>
                    <span>{word.meaning_ar}</span>
                    {word.source_kind ? <span className="lng-word__tag">{word.source_kind === "book" ? "كتاب" : "فيديو"}</span> : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="lng-note" style={{ marginTop: 8 }}>
                كلمات المرحلة بتتضاف أول ما تخلص الأجزاء.
              </p>
            )}
            <Link className="btn btn--sm" style={{ marginTop: 10 }} href={`${base}/words`}>
              كل كلمات المرحلة
            </Link>
          </section>
        </div>

        <aside className="trk__side">
          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">وأنك؟</span>
            <p className="trk-card__body">
              الكلمات بتتلم من الفيديو والكتاب. بعد كل جزء بتعمل مراجعة سريعة، وتقدر تراجعها من موبايلك في أي وقت.
            </p>
          </div>
          <div className="trk-card">
            <span className="trk-card__label">ليه كده</span>
            <p className="trk-card__body">
              الكلمة بتبدأ من حاجة سمعتها أو قريتها. المراجعة بعد كل جزء بتخليها تثبت — مش كلمتين متكررين من غير معنى.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
