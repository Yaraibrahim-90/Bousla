import Link from "next/link";
import { notFound } from "next/navigation";
import { ar, countAr, minutesLabel, nouns } from "@/lib/format";
import { getActiveEnrollment, getProfile, getStageProgress, requireUser } from "@/lib/data";
import {
  getChosenSource,
  getLanguageBySlug,
  getLevelByCode,
  getLevelStages,
  getLevels,
  getStageBriefs,
} from "@/lib/lang";

export default async function LevelPage({
  params,
}: {
  params: Promise<{ slug: string; level: string }>;
}) {
  const { slug, level: levelCode } = await params;
  const { supabase, user } = await requireUser();

  const found = await getLanguageBySlug(supabase, slug);
  if (!found) notFound();
  const { track, language } = found;
  const level = await getLevelByCode(supabase, language.id, decodeURIComponent(levelCode));
  if (!level) notFound();

  const [stages, levels, profile, enrollment] = await Promise.all([
    getLevelStages(supabase, level.id),
    getLevels(supabase, language.id),
    getProfile(supabase, user.id),
    getActiveEnrollment(supabase, user.id),
  ]);
  const briefs = await getStageBriefs(supabase, stages);
  const enrolled = enrollment?.track_id === track.id ? enrollment : null;
  const progress = enrolled ? await getStageProgress(supabase, enrolled.id) : [];
  const doneIds = new Set(progress.filter((row) => row.status === "done").map((row) => row.stage_id));
  const done = briefs.filter((b) => doneIds.has(b.stage.id)).length;

  const totalMinutes = briefs.reduce((sum, b) => sum + b.minutes, 0);
  const totalSources = briefs.reduce((sum, b) => sum + b.sourceCount, 0);
  const totalParts = briefs.reduce((sum, b) => sum + b.parts.length, 0);
  const daily = Math.max(5, profile?.daily_minutes ?? 30);
  const days = totalMinutes ? Math.ceil(totalMinutes / daily) : 0;

  const meta = [
    briefs.length ? countAr(briefs.length, nouns.stage) : "",
    totalSources ? countAr(totalSources, nouns.source) : "",
    totalMinutes ? minutesLabel(totalMinutes) : "",
    days ? `تخلص في ${countAr(days, nouns.day)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const firstOpen = briefs.find((b) => !doneIds.has(b.stage.id)) ?? null;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">
          {track.name_ar} · {level.code}
        </h1>
        <p className="page-sub">
          {briefs.length ? `${countAr(briefs.length, nouns.stage)} · اختار المرحلة اللي تبدأ بيها` : "لسه مفيش مراحل"}
        </p>
      </div>

      {briefs.length ? (
        <div className="trk">
          <div className="lng">
            <section className="lng-hero">
              <div className="lng-hero__top">
                <span className="lng-code">{level.code}</span>
                <div>
                  <h2 className="lng-hero__title">
                    {track.name_ar} · {level.code}
                  </h2>
                  <p className="lng-hero__meta">{meta}</p>
                </div>
                <span className="lng-count">
                  {ar(done)} من {ar(briefs.length)}
                </span>
              </div>
            </section>

            {briefs.map((brief) => {
              const isDone = doneIds.has(brief.stage.id);
              const isNext = firstOpen?.stage.id === brief.stage.id;
              const sub = [
                brief.stage.outcome_ar,
                brief.parts.length ? countAr(brief.parts.length, nouns.part) : "",
                brief.source?.type === "book" ? "" : "",
                brief.minutes ? minutesLabel(brief.minutes) : "",
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <Link
                  key={brief.stage.id}
                  href={`/app/languages/${track.slug}/${level.code}/${brief.ord}`}
                  className={`lng-row${isNext ? " lng-row--now" : isDone ? "" : " lng-row--next"}`}
                >
                  <span className="lng-row__num">{ar(brief.ord)}</span>
                  <span>
                    <span className="lng-row__t">{brief.stage.name_ar}</span>
                    <span className="lng-row__s">{sub || "المحتوى بيتضاف هنا"}</span>
                  </span>
                  <span className={`btn${isNext ? " btn--primary" : ""}`}>
                    {isDone ? "خلصت" : isNext ? (done ? "كمل" : "ابدأ") : "افتح"}
                  </span>
                </Link>
              );
            })}
          </div>

          <aside className="trk__side">
            <div className="trk-card">
              <span className="trk-card__label">تفذكّر في {level.code}</span>
              <div className="trk-progress">
                <span style={{ width: `${briefs.length ? Math.round((done / briefs.length) * 100) : 0}%` }} />
              </div>
              <p className="trk-card__meta">
                {done
                  ? `${ar(done)} من ${ar(briefs.length)} مراحل خلصتها`
                  : firstOpen
                    ? `لسه مبتدئش · أول مرحلة ${briefs[0].minutes ? countAr(Math.ceil(briefs[0].minutes / daily), nouns.day) : "—"}`
                    : ""}
              </p>
            </div>

            <div className="trk-card trk-card--teal">
              <span className="trk-card__label">كل مرحلة فيها</span>
              <ul className="bullet">
                <li>بلاي ليست فيديو</li>
                <li>كتاب بجزء محدد</li>
                <li>كويز ١٠ أسئلة</li>
                <li>مشروع صغير</li>
              </ul>
            </div>

            <div className="trk-card">
              <span className="trk-card__label">شارة {level.code}</span>
              <div className="lng-badge">★</div>
              <p className="trk-card__body">بتتطلع لما بتخلص مشروع المستوى.</p>
            </div>
          </aside>
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مراحل {level.code} لسه بتتضاف</p>
          <p className="empty-box__body">أول ما تنزل مراحل المستوى ده هتلاقيها هنا، كل مرحلة بمصادرها وأجزائها.</p>
        </div>
      )}
    </>
  );
}
