import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns, partLabel, SOURCE_TYPE_LABEL } from "@/lib/format";
import { getActiveEnrollment, getProfile, getStageProgress, requireUser } from "@/lib/data";
import { getChosenSource, getLanguageBySlug, getLevelByCode, getLevelStages, getPartProgress, getStageWords } from "@/lib/lang";

export default async function LangStagePage({
  params,
}: {
  params: Promise<{ slug: string; level: string; ord: string }>;
}) {
  const { slug, level: levelCode, ord } = await params;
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

  const { chosen, links } = await getChosenSource(supabase, stage.id);
  const source = chosen?.source ?? null;
  const parts = source
    ? ((await supabase
        .from("source_parts")
        .select("*")
        .eq("source_id", source.id)
        .order("ord", { ascending: true })
        .then((r) => (r.data ?? []) as { id: string; ord: number; title: string; minutes: number | null; video_id: string | null }[])) ?? [])
    : [];

  const [progressRows, words, profile, enrollment] = await Promise.all([
    getPartProgress(supabase, user.id, parts.map((p) => p.id)),
    getStageWords(supabase, stage.id),
    getProfile(supabase, user.id),
    getActiveEnrollment(supabase, user.id),
  ]);
  const enrolled = enrollment?.track_id === track.id ? enrollment : null;
  const stageProgress = enrolled
    ? ((await getStageProgress(supabase, enrolled.id)).find((p) => p.stage_id === stage.id) ?? null)
    : null;

  const doneParts = parts.filter((p) => progressRows.get(p.id)?.status === "done").length;
  const totalMinutes = parts.reduce((sum, p) => sum + (p.minutes ?? 0), 0) || (source?.total_minutes ?? stage.est_minutes ?? 0);
  const daily = Math.max(5, profile?.daily_minutes ?? 30);
  const days = totalMinutes ? Math.ceil(totalMinutes / daily) : 0;
  const nextPart = parts.find((p) => progressRows.get(p.id)?.status !== "done") ?? parts[0] ?? null;

  const learn = (stage.outcome_ar ?? "").split("·").map((s) => s.trim()).filter(Boolean);
  const bookLinks = links.filter((l) => l.source?.type === "book");
  const videoLinks = links.filter((l) => l.source?.type === "video_playlist" || l.source?.type === "course");

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">
          المرحلة {ar(ordNum)}: {stage.name_ar}
        </h1>
        <p className="page-sub">
          {track.name_ar} · {level.code} · بلاي ليست + كتاب
        </p>
      </div>

      <div className="trk">
        <div className="lng">
          <section className="lng-hero">
            <div className="lng-hero__top">
              <span className="lng-hero__kicker">المصدر اللي اخترناه لك</span>
              <span className="lng-count">
                المرحلة {ar(ordNum)} من {ar(stages.length)}
              </span>
            </div>

            {source ? (
              <>
                <div className="lng-src lng-src--peach">
                  <div className="lng-src__main">
                    <div className="lng-src__top">
                      <span className="lng-src__t">{source.title_ar}</span>
                      <span className="lng-src__kind">{SOURCE_TYPE_LABEL[source.type] ?? source.type}</span>
                    </div>
                    <p className="lng-src__m">
                      {[
                        source.provider,
                        source.level,
                        parts.length ? countAr(parts.length, nouns.part) : "",
                        source.total_minutes ? minutesLabel(source.total_minutes) : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <span className="lng-src__thumb">▶</span>
                </div>

                {bookLinks.slice(0, 1).map((link) => (
                  <div key={link.id} className="lng-src">
                    <div className="lng-src__main">
                      <div className="lng-src__top">
                        <span className="lng-src__t">{link.source?.title_ar}</span>
                        <span className="lng-src__kind">كتاب</span>
                      </div>
                      <p className="lng-src__m">
                        {[link.source?.level, link.source?.provider, link.source?.total_minutes ? minutesLabel(link.source.total_minutes) : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="lng-src__thumb">{language.code}</span>
                  </div>
                ))}

                <p className="lng-note" style={{ marginTop: 10 }}>
                  بلاي ليست وكتاب مع بعض: الفيديو بشرح، والكتاب تمارين — بينفع الاتنين بالتوازي.
                </p>
              </>
            ) : (
              <p className="lng-note" style={{ marginTop: 8 }}>
                لسه مفيش مصادر للمرحلة دي — أول ما تنزل هتلاقيها هنا.
              </p>
            )}
          </section>

          <div className="lng-actions">
            {nextPart ? (
              <Link className="btn btn--primary" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/part/${nextPart.ord}`}>
                {doneParts ? "كمّل" : "ابدأ"} الجزء {ar(nextPart.ord)}
              </Link>
            ) : (
              <span className="btn" aria-disabled>
                لسه مفيش أجزاء
              </span>
            )}
            <div className="lng-actions__btns">
              <Link className="btn" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/sources`}>
                غيّر المصدر
              </Link>
            </div>
          </div>
          <p className="lng-note">مش عاجبك؟ شوف كل المصادر والكتب للمرحلة</p>

          <div className="lng-cols">
            <section className="lng-panel">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">هتتعلم إيه</h2>
              </div>
              {learn.length ? (
                <ul className="bullet">
                  {learn.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="lng-note" style={{ marginTop: 8 }}>
                  لسه مفيش مخرجات مكتوبة للمرحلة.
                </p>
              )}
            </section>

            <section className="lng-panel">
              <div className="lng-panel__head">
                <h2 className="lng-panel__title">أجزاء المرحلة</h2>
                <span className="lng-count">
                  {parts.length ? `${ar(doneParts)} من ${ar(parts.length)}` : "لسه"}
                </span>
              </div>
              {parts.length ? (
                <div className="lsn-idx">
                  {parts.slice(0, 5).map((part) => {
                    const state = progressRows.get(part.id)?.status;
                    return (
                      <Link
                        key={part.id}
                        href={`/app/languages/${track.slug}/${level.code}/${ordNum}/part/${part.ord}`}
                        className={`lsn-idx__row${state === "done" ? " is-done" : nextPart?.id === part.id ? " is-now" : ""}`}
                      >
                        <span className="lsn-idx__num">{ar(part.ord)}</span>
                        <span className="lsn-idx__title">{partLabel(part.ord, part.title)}</span>
                        <span className="lsn-idx__min">{part.minutes ? minutesLabel(part.minutes) : ""}</span>
                      </Link>
                    );
                  })}
                  {parts.length > 5 ? (
                    <span className="lsn-idx__row">
                      <span className="lsn-idx__num">+</span>
                      <span className="lsn-idx__title">{countAr(parts.length - 5, nouns.part)} بعد كده</span>
                    </span>
                  ) : null}
                </div>
              ) : (
                <p className="lng-note" style={{ marginTop: 8 }}>
                  أجزاء المرحلة لسه بتتضاف.
                </p>
              )}
            </section>
          </div>

          <div className="lng-foot">
            <span className="lng-foot__note">
              كلمات المرحلة {words.length ? countAr(words.length, { one: "كلمة", two: "كلمتين", few: "كلمات", many: "كلمة" }) : "لسه بتتضاف"}
            </span>
            <div className="lng-actions__btns">
              <Link className="btn btn--sm" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/words`}>
                كلمات المرحلة
              </Link>
              <Link className="btn btn--sm" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/skills`}>
                المهارات الأربعة
              </Link>
            </div>
          </div>
        </div>

        <aside className="trk__side">
          <div className="trk-card">
            <span className="trk-card__label">وقت المرحلة</span>
            <p className="trk-card__big">{totalMinutes ? minutesLabel(totalMinutes) : "لسه"}</p>
            <p className="trk-card__meta">
              {days ? `${countAr(days, nouns.day)} بمعدل ${countAr(daily, nouns.minute)}` : ""}
            </p>
            <div className="trk-progress">
              <span style={{ width: `${parts.length ? Math.round((doneParts / parts.length) * 100) : 0}%` }} />
            </div>
            <p className="trk-card__meta">
              {parts.length ? `${ar(doneParts)} من ${ar(parts.length)} أجزاء` : "لسه مفيش أجزاء"}
            </p>
          </div>

          <div className="trk-card trk-card--teal">
            <span className="trk-card__label">بعد المرحلة</span>
            <p className="trk-card__body">
              كويز ١٠ أسئلة (٧ صح للنجاح)، وبعده مشروع.
              {stages.length > ordNum ? ` وبعدها تفتح المرحلة ${ar(ordNum + 1)}.` : " وبعدها تفتح المستوى اللي بعده."}
            </p>
            <div className="lng-actions__btns" style={{ marginTop: 8 }}>
              <Link className="btn btn--sm" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/quiz`}>
                الكويز
              </Link>
              <Link className="btn btn--sm" href={`/app/languages/${track.slug}/${level.code}/${ordNum}/project`}>
                المشروع
              </Link>
            </div>
          </div>

          {stageProgress?.status === "done" ? (
            <div className="trk-card">
              <span className="trk-card__label">خلصت المرحلة</span>
              <p className="trk-card__body">مشروعك اتقبل — المرحلة دي مكتملة.</p>
            </div>
          ) : null}
        </aside>
      </div>
    </>
  );
}
