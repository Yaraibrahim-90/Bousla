import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns, partLabel, SOURCE_TYPE_LABEL } from "@/lib/format";
import { getProfile, requireUser } from "@/lib/data";
import { completePartAction } from "@/app/actions/lang";
import {
  getChosenSource,
  getLanguageBySlug,
  getLevelByCode,
  getLevelStages,
  getPartProgress,
  getStageWords,
} from "@/lib/lang";
import { PartQuestion } from "@/components/lang/PartQuestion";

export default async function LangPartPage({
  params,
}: {
  params: Promise<{ slug: string; level: string; ord: string; n: string }>;
}) {
  const { slug, level: levelCode, ord, n } = await params;
  const { supabase, user } = await requireUser();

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
  const partOrd = Number(n);
  const parts = source
    ? (((await supabase
        .from("source_parts")
        .select("*")
        .eq("source_id", source.id)
        .order("ord", { ascending: true })).data ?? []) as {
        id: string;
        ord: number;
        title: string;
        minutes: number | null;
        video_id: string | null;
      }[])
    : [];
  const part = parts.find((p) => p.ord === partOrd) ?? null;
  if (!part) notFound();

  const [progressRows, words, profile, quiz] = await Promise.all([
    getPartProgress(supabase, user.id, parts.map((p) => p.id)),
    getStageWords(supabase, stage.id),
    getProfile(supabase, user.id),
    supabase
      .from("quiz_questions")
      .select("id, question_ar, options, sort, part_id")
      .eq("stage_id", stage.id)
      .order("sort", { ascending: true })
      .then((r) => (r.data ?? []) as { id: string; question_ar: string; options: string[]; sort: number; part_id: string | null }[]),
  ]);
  const question = quiz.find((q) => q.part_id === part.id) ?? quiz.find((q) => q.sort === partOrd) ?? null;
  const partWords = words.filter((w) => w.part_id === part.id);
  const nextPart = parts.find((p) => p.ord === partOrd + 1) ?? null;
  const daily = Math.max(5, profile?.daily_minutes ?? 30);
  const doneParts = parts.filter((p) => progressRows.get(p.id)?.status === "done").length;
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">
          الجزء {ar(partOrd)}: {partLabel(partOrd, part.title)}
        </h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · المرحلة {ar(ordNum)} ·{" "}
          {part.minutes ? minutesLabel(part.minutes) : ""} {part.minutes ? "·" : ""} سؤال واحد بعده
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero lng-hero--white">
            <div className="lng-hero__top">
              <span className="lng-hero__kicker">
                {[
                  track.name_ar,
                  level.code,
                  `الجزء ${ar(partOrd)} من ${ar(parts.length)}`,
                  part.minutes ? minutesLabel(part.minutes) : "",
                  source ? (SOURCE_TYPE_LABEL[source.type] ?? source.type) : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <span className="lng-count">المرحلة {ar(ordNum)}</span>
            </div>

            <div className="lng-player" style={{ marginTop: 10 }}>
              {part.video_id ? (
                <iframe
                  src={`https://www.youtube.com/embed/${part.video_id}`}
                  title={partLabel(partOrd, part.title)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <p className="lng-player__empty">
                  {source
                    ? "الجزء ده مش فيديو — افتح الكتاب من تحت."
                    : "لسه مفيش مصدر متظبط للمرحلة دي، فأول ما يتحدد هيظهر الفيديو هنا."}
                </p>
              )}
            </div>
          </section>

          <section className="lng-panel">
            <div className="lng-panel__head">
              <h2 className="lng-panel__title">سؤال بعد الفيديو</h2>
              <span className="lng-count">سؤال واحد بس</span>
            </div>
            {question ? (
              <PartQuestion questionId={question.id} prompt={question.question_ar} options={question.options} />
            ) : (
              <p className="lng-note" style={{ marginTop: 8 }}>
                سؤال الجزء ده لسه بيتضاف — أول ما ينزل هيظهر هنا بعد الفيديو.
              </p>
            )}
          </section>

          <div className="lng-actions">
            <form action={completePartAction}>
              <input type="hidden" name="partId" value={part.id} />
              <input type="hidden" name="next" value={`${base}/part/${partOrd}/done`} />
              <button className="btn btn--primary" type="submit">
                خلّصت الجزء
              </button>
            </form>
            <div className="lng-actions__btns">
              {source?.url ? (
                <a className="btn" href={source.url} target="_blank" rel="noreferrer">
                  افتح الكتاب
                </a>
              ) : (
                <Link className="btn" href={`${base}/sources`}>
                  شوف المصادر
                </Link>
              )}
            </div>
          </div>
          <p className="lng-note">
            {partWords.length
              ? `${countAr(partWords.length, { one: "كلمة", two: "كلمتين", few: "كلمات", many: "كلمة" })} في الجزء ده — بتتجمع مع كلمات المرحلة.`
              : "كلمات الجزء بتتضاف أول ما تخلصه."}
          </p>
        </div>

        <aside className="trk__side">
          <div className="trk-card">
            <div className="lng-panel__head">
              <span className="trk-card__label">أجزاء المرحلة</span>
              <span className="lng-count">
                {ar(doneParts)} من {ar(parts.length)}
              </span>
            </div>
            <div className="lsn-idx">
              {parts.map((p) => {
                const state = progressRows.get(p.id)?.status;
                return (
                  <Link
                    key={p.id}
                    href={`${base}/part/${p.ord}`}
                    className={`lsn-idx__row${state === "done" ? " is-done" : p.ord === partOrd ? " is-now" : ""}`}
                  >
                    <span className="lsn-idx__num">{ar(p.ord)}</span>
                    <span className="lsn-idx__title">{partLabel(p.ord, p.title)}</span>
                    <span className="lsn-idx__min">{p.minutes ? minutesLabel(p.minutes) : ""}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">كلمات الجزء</span>
            {partWords.length ? (
              <ul className="bullet">
                {partWords.slice(0, 6).map((word) => (
                  <li key={word.id}>
                    {word.word_foreign} — {word.meaning_ar}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="trk-card__body">لسه مفيش كلمات للجزء ده.</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
