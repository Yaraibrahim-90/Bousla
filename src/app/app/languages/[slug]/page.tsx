import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";
import { getActiveEnrollment, getProfile, getStageProgress, requireUser } from "@/lib/data";
import {
  getLanguageBySlug,
  getLanguageStats,
  getLevelStages,
  getLevels,
  getStageBriefs,
  levelRange,
} from "@/lib/lang";

export default async function LanguagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user } = await requireUser();

  const found = await getLanguageBySlug(supabase, slug);
  if (!found) notFound();
  const { track, language } = found;

  const [levels, profile, enrollment] = await Promise.all([
    getLevels(supabase, language.id),
    getProfile(supabase, user.id),
    getActiveEnrollment(supabase, user.id),
  ]);

  const levelInfo: { level: (typeof levels)[number]; stages: Awaited<ReturnType<typeof getLevelStages>> }[] = [];
  for (const level of levels) {
    levelInfo.push({ level, stages: await getLevelStages(supabase, level.id) });
  }

  const allStageIds = levelInfo.flatMap((row) => row.stages.map((s) => s.stage_id));
  const stats = await getLanguageStats(supabase, allStageIds);

  // the level she is inside right now, when this language is her active track
  const enrolled = enrollment?.track_id === track.id ? enrollment : null;
  const currentLevel =
    levelInfo.find((row) => row.stages.some((s) => s.stage_id === enrolled?.current_stage_id)) ?? levelInfo[0] ?? null;
  const currentBriefs = currentLevel ? await getStageBriefs(supabase, currentLevel.stages) : [];
  const progress = enrolled ? await getStageProgress(supabase, enrolled.id) : [];
  const doneIds = new Set(progress.filter((row) => row.status === "done").map((row) => row.stage_id));
  const doneInLevel = currentBriefs.filter((b) => doneIds.has(b.stage.id)).length;

  const meta = [
    levelRange(levels),
    levels.length ? countAr(levels.length, { one: "مستوى", two: "مستويين", few: "مستويات", many: "مستوى" }) : "",
    stats.sourceCount ? countAr(stats.sourceCount, nouns.source) : "",
    stats.minutes ? minutesLabel(stats.minutes) : "",
    stats.allFree && stats.sourceCount ? "مجاني" : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">{track.name_ar}</h1>
        <p className="page-sub">
          {levels.length ? `${levelRange(levels)} · ${countAr(levels.length, { one: "مستوى", two: "مستويين", few: "مستويات", many: "مستوى" })} · كلها مفتوحة` : "لسه مفيش مستويات"}
        </p>
      </div>

      {levels.length ? (
        <div className="trk">
          <div className="lng">
            <section className="lng-hero">
              <div className="lng-hero__top">
                <span className="lng-code">{language.code}</span>
                <div>
                  <h2 className="lng-hero__title">{track.name_ar}</h2>
                  {enrolled && currentLevel ? (
                    <span className="lng-count">مستواك: {currentLevel.level.code}</span>
                  ) : null}
                </div>
              </div>
              <p className="lng-hero__meta">{meta}</p>
            </section>

            <nav className="lng-levels">
              {levelInfo.map(({ level, stages }) => {
                const isNow = currentLevel?.level.id === level.id;
                return (
                  <Link
                    key={level.id}
                    href={`/app/languages/${track.slug}/${level.code}`}
                    className={`lng-level${isNow ? " lng-level--now" : ""}${stages.length ? "" : " lng-level--empty"}`}
                  >
                    <span className="lng-level__code">{level.code}</span>
                    <span className="lng-level__meta">
                      {stages.length ? countAr(stages.length, nouns.stage) : "لسه"}
                    </span>
                    {isNow ? <span className="lng-level__here">إنت هنا</span> : null}
                  </Link>
                );
              })}
            </nav>
            <p className="lng-note">
              كل المستويات مفتوحة — تقدر تبدأ من أي مستوى، وكل مستوى بتكمله بيديك شارة.
            </p>

            {currentLevel ? (
              <section className="lng-panel">
                <div className="lng-panel__head">
                  <h2 className="lng-panel__title">مراحل {currentLevel.level.code}</h2>
                  <span className="lng-count">
                    {currentBriefs.length ? `${ar(doneInLevel)} من ${ar(currentBriefs.length)}` : "لسه"}
                  </span>
                </div>
                {currentBriefs.length ? (
                  currentBriefs.map((brief, index) => {
                    const isDone = doneIds.has(brief.stage.id);
                    const first = !isDone && currentBriefs.slice(0, index).every((b) => doneIds.has(b.stage.id));
                    return (
                      <Link
                        key={brief.stage.id}
                        href={`/app/languages/${track.slug}/${currentLevel.level.code}/${brief.ord}`}
                        className={`lng-row${first ? " lng-row--now" : " lng-row--next"}`}
                      >
                        <span className="lng-row__num">{ar(brief.ord)}</span>
                        <span>
                          <span className="lng-row__t">{brief.stage.name_ar}</span>
                          <span className="lng-row__s">
                            {[
                              brief.stage.outcome_ar,
                              brief.parts.length ? countAr(brief.parts.length, nouns.part) : "",
                              brief.minutes ? minutesLabel(brief.minutes) : "",
                            ]
                              .filter(Boolean)
                              .join(" · ") || "المحتوى بيتضاف هنا"}
                          </span>
                        </span>
                        <span className={`btn${first ? " btn--primary" : ""}`}>
                          {isDone ? "خلصت" : first ? (progress.length ? "كمل" : "ابدأ") : "افتح"}
                        </span>
                      </Link>
                    );
                  })
                ) : (
                  <p className="lng-note" style={{ marginTop: 10 }}>
                    مراحل {currentLevel.level.code} لسه بتتضاف — أول ما تنزل هتلاقيها هنا.
                  </p>
                )}
              </section>
            ) : null}
          </div>

          <aside className="trk__side">
            <div className="trk-card trk-card--time">
              <span className="trk-card__label">وقتك</span>
              <div className="trk-time__row">
                <span>في اليوم</span>
                <b>{countAr(profile?.daily_minutes ?? 30, nouns.minute)}</b>
              </div>
              <div className="trk-time__row">
                <span>أيام في الأسبوع</span>
                <b>{countAr(profile?.days_per_week ?? 5, nouns.day)}</b>
              </div>
              <Link className="btn trk-time__btn" href="/app/settings">
                عدّل وقتك
              </Link>
            </div>

            <div className="trk-card trk-card--teal">
              <span className="trk-card__label">هتطلع من {currentLevel?.level.code ?? "المستوى"} بإيه</span>
              {currentBriefs.some((b) => b.stage.outcome_ar) ? (
                <ul className="bullet">
                  {currentBriefs
                    .filter((b) => b.stage.outcome_ar)
                    .slice(0, 4)
                    .map((b) => (
                      <li key={b.stage.id}>{b.stage.outcome_ar}</li>
                    ))}
                </ul>
              ) : (
                <p className="trk-card__body">لسه مفيش مخرجات مكتوبة للمستوى ده.</p>
              )}
            </div>

            <div className="trk-card">
              <span className="trk-card__label">شارة {currentLevel?.level.code ?? ""}</span>
              <div className="lng-badge">★</div>
              <p className="trk-card__body">
                بتتطلع لما بتخلص مشروع المستوى.
                {currentLevel
                  ? ` ${currentLevel.level.code} فيه ${countAr(currentBriefs.length, nouns.stage)}${
                      stats.parts ? ` · ${countAr(stats.parts, nouns.source)}` : ""
                    }.`
                  : ""}
              </p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش مستويات لسه</p>
          <p className="empty-box__body">أول ما تتضاف مستويات اللغة دي، هتلاقيها هنا من A1 لـ C2.</p>
        </div>
      )}
    </>
  );
}
