import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns, partLabel } from "@/lib/format";
import { getActiveEnrollment, getStreak, requireUser } from "@/lib/data";
import {
  getChosenSource,
  getLanguageBySlug,
  getLevelByCode,
  getLevelStages,
  getPartProgress,
  getStageWords,
} from "@/lib/lang";

export default async function PartDonePage({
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
        .select("id, ord, title, minutes")
        .eq("source_id", source.id)
        .order("ord", { ascending: true })).data ?? []) as {
        id: string;
        ord: number;
        title: string;
        minutes: number | null;
      }[])
    : [];
  const part = parts.find((p) => p.ord === partOrd) ?? null;
  if (!part) notFound();

  const [progressRows, words, enrollment] = await Promise.all([
    getPartProgress(supabase, user.id, parts.map((p) => p.id)),
    getStageWords(supabase, stage.id),
    getActiveEnrollment(supabase, user.id),
  ]);
  const streak = enrollment ? await getStreak(supabase, enrollment.id) : { days: 0, dots: [] };
  const partWords = words.filter((w) => w.part_id === part.id);
  const doneParts = parts.filter((p) => progressRows.get(p.id)?.status === "done").length;
  const nextPart = parts.find((p) => p.ord === partOrd + 1) ?? null;
  const base = `/app/languages/${track.slug}/${level.code}/${ordNum}`;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">خلصت جزء {ar(partOrd)}</h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · المرحلة {ar(ordNum)}
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero" style={{ background: "var(--teal-soft)" }}>
            <div className="lng-hero__top">
              <span className="lng-code" style={{ background: "var(--teal)", color: "#fff" }}>
                ✓
              </span>
              <div>
                <h2 className="lng-hero__title">
                  خلصت جزء {ar(partOrd)} من {ar(parts.length)}
                </h2>
                <p className="lng-hero__meta">
                  المرحلة {ar(ordNum)} · {partLabel(partOrd, part.title)}
                  {part.minutes ? ` · ${minutesLabel(part.minutes)}` : ""}
                </p>
              </div>
              {streak.days ? <span className="lng-count">الستريك: {countAr(streak.days, nouns.day)}</span> : null}
            </div>
            <div className="trk-progress" style={{ marginTop: 12 }}>
              <span style={{ width: `${parts.length ? Math.round((doneParts / parts.length) * 100) : 0}%` }} />
            </div>
          </section>

          <div className="lng-cols">
            <section className="lng-panel">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">تعلمت النهاردة</h2>
                <span className="lng-count">
                  {partWords.length
                    ? countAr(partWords.length, { one: "كلمة", two: "كلمتين", few: "كلمات", many: "كلمة" })
                    : "لسه"}
                </span>
              </div>
              {partWords.length ? (
                <ul className="bullet">
                  {partWords.map((word) => (
                    <li key={word.id}>
                      {word.word_foreign} — {word.meaning_ar}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="lng-note" style={{ marginTop: 8 }}>
                  كلمات الجزء ده لسه بتتضاف.
                </p>
              )}
            </section>

            <section className="lng-panel lng-panel--peach">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">بكرة</h2>
              </div>
              {nextPart ? (
                <>
                  <p className="lng-skill__t" style={{ marginTop: 8 }}>
                    الجزء {ar(nextPart.ord)}: {partLabel(nextPart.ord, nextPart.title)}
                  </p>
                  <p className="lng-note" style={{ marginTop: 6, textAlign: "right" }}>
                    {nextPart.minutes ? `${minutesLabel(nextPart.minutes)} · ` : ""}
                    المرحلة مفتوحة، تقدر تكمل في أي وقت.
                  </p>
                  <Link className="btn btn--primary btn--sm" style={{ marginTop: 10 }} href={`${base}/part/${nextPart.ord}`}>
                    كمّل الجزء {ar(nextPart.ord)} دلوقتي
                  </Link>
                </>
              ) : (
                <p className="lng-note" style={{ marginTop: 8 }}>
                  دي آخر جزء في المرحلة — الجاي الكويز والمشروع.
                </p>
              )}
            </section>
          </div>

          <div className="lng-actions">
            <div className="lng-actions__btns">
              <Link className="btn" href="/app/day">
                كفاية النهاردة
              </Link>
              <Link className="btn btn--primary" href={nextPart ? `${base}/part/${nextPart.ord}` : `${base}/quiz`}>
                {nextPart ? `كمّل الجزء ${ar(nextPart.ord)} دلوقتي` : "روح للكويز"}
              </Link>
            </div>
            <span className="lng-actions__hint">«كفاية» بيرجّعك على النهاردة، والشغل محفوظ.</span>
          </div>
        </div>

        <aside className="trk__side">
          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">اللي جاي في المرحلة</span>
            <ul className="bullet">
              <li>{countAr(Math.max(parts.length - doneParts, 0), nouns.part)} باقية</li>
              <li>كويز ١٠ أسئلة</li>
              <li>مشروع: تسجيل دقيقة</li>
              <li>شارة {level.code}</li>
            </ul>
          </div>
          <div className="trk-card">
            <span className="trk-card__label">أجزاء المرحلة</span>
            <div className="trk-progress">
              <span style={{ width: `${parts.length ? Math.round((doneParts / parts.length) * 100) : 0}%` }} />
            </div>
            <p className="trk-card__meta">
              {ar(doneParts)} من {ar(parts.length)} أجزاء
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
