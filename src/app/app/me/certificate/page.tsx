import Link from "next/link";
import {
  getActiveEnrollment,
  getEnrollments,
  getProfile,
  getStages,
  getStageProgress,
  getTrackById,
  getTrackStats,
  requireUser,
} from "@/lib/data";
import { ar, countAr, dateLabel, nouns } from "@/lib/format";

const VERIFY_BASE = "bousla-flax.vercel.app";

/** deterministic code from real ids so the same certificate always shows the same code */
function certCode(enrollmentId: string, trackId: string): string {
  const raw = `${enrollmentId}:${trackId}`.replace(/-/g, "");
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) h = (h * 31 + raw.charCodeAt(i)) % 0xffffffff;
  const hex = h.toString(16).toUpperCase().padStart(8, "0");
  return `BSL-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export default async function CertificatePage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);

  const enrollments = enrollment ? await getEnrollments(supabase, user.id) : [];

  let trackName = "";
  let stages: { id: string; name_ar: string }[] = [];
  let doneStages = 0;
  let doneMinutes = 0;
  let sourceCount = 0;
  let complete = false;
  let code = "";
  let finishedOn = "";

  if (enrollment) {
    const track = await getTrackById(supabase, enrollment.track_id);
    const allStages = await getStages(supabase, enrollment.track_id);
    const progress = await getStageProgress(supabase, enrollment.id);
    const stats = track ? await getTrackStats(supabase, track.id) : { sourceCount: 0, minutes: 0 };

    const { data: taskRows } = await supabase
      .from("day_tasks")
      .select("status,minutes,done_at")
      .eq("enrollment_id", enrollment.id);
    const tasks = (taskRows ?? []) as { status: string; minutes: number | null; done_at: string | null }[];
    const done = tasks.filter((t) => t.status === "done");

    trackName = track?.name_ar ?? "";
    stages = allStages.map((s) => ({ id: s.id, name_ar: s.name_ar }));
    doneStages = progress.filter((p) => p.status === "done").length;
    doneMinutes = done.reduce((sum, t) => sum + (t.minutes ?? 0), 0);
    sourceCount = stats.sourceCount;
    complete = stages.length > 0 && doneStages === stages.length;
    code = certCode(enrollment.id, enrollment.track_id);
    const lastDone = done
      .map((t) => t.done_at)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop();
    finishedOn = lastDone ?? enrollment.started_at;
  }

  const totalTracks = enrollments.length;
  const name = profile?.name ?? "";
  const hours = Math.round(doneMinutes / 60);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">شهادتك</h1>
        <p className="page-sub">
          {complete ? `شهادة إتمام ${trackName}` : trackName ? `شهادة إتمام ${trackName} — لسه مكملتش` : "لسه مفيش مسار"}
        </p>
      </div>

      <div className="crt-wrap">
        <div className="crt-main">
          {complete ? (
            <section className="crt">
              <div className="crt__top">
                <span className="crt__kicker">شهادة إتمام</span>
                <span className="crt__brand">بوصلة</span>
              </div>
              <h2 className="crt__track">{trackName}</h2>
              <p className="crt__lead">بتشهد إن</p>
              <p className="crt__name">{name}</p>
              <p className="crt__meta">
                {[
                  `خلصت المسار كامل: ${countAr(doneStages, nouns.stage)}`,
                  `${countAr(hours, nouns.hour)} تعلّم`,
                  `${countAr(sourceCount, nouns.source)}`,
                ].join(" · ")}
              </p>

              <h3 className="crt__label">اللي اتعلمته</h3>
              <div className="crt__chips">
                {stages.map((s) => (
                  <span className="crt-chip" key={s.id}>
                    {s.name_ar}
                  </span>
                ))}
              </div>

              <h3 className="crt__label">المراحل اللي خلصتها</h3>
              <div className="crt__chips">
                {stages.map((s, i) => (
                  <span className="crt-chip crt-chip--done" key={s.id}>
                    <span className="crt-chip__tick" aria-hidden="true">
                      ✓
                    </span>
                    {ar(i + 1)} {s.name_ar}
                  </span>
                ))}
              </div>

              <div className="crt__foot">
                <div className="crt__stamp">
                  <span className="crt__date">{dateLabel(finishedOn)}</span>
                  <span className="crt__code">رقم التحقق: {code}</span>
                  <span className="crt__verify">اتحقّق من الشهادة على {VERIFY_BASE}/verify</span>
                </div>
                <span className="crt__seal" aria-hidden="true">
                  ★
                </span>
              </div>
            </section>
          ) : (
            <section className="crt crt--empty">
              <div className="crt__top">
                <span className="crt__kicker">شهادة إتمام</span>
                <span className="crt__brand">بوصلة</span>
              </div>
              <div className="crt-empty">
                <p className="crt-empty__title">لسه مفيش شهادة</p>
                <p className="crt-empty__body">
                  {stages.length
                    ? `خلصت ${countAr(doneStages, nouns.stage)} من ${ar(stages.length)} في ${trackName}. الشهادة بتتفتح لما تخلص المسار كامل.`
                    : "اختار مسار الأول، وبعدها الشهادة بتتبني لوحدها مع كل مرحلة بتخلصها."}
                </p>
                <Link className="btn btn--primary" href={enrollment ? "/app" : "/onboarding/field"}>
                  {enrollment ? "كمّل من النهاردة" : "اختار مسارك"}
                </Link>
              </div>
            </section>
          )}

          <div className="crt-actions">
            <button className="btn btn--primary" type="button" disabled>
              نزّل PDF
            </button>
            <Link className="btn" href="/app/me/share">
              شارك
            </Link>
            <button className="btn" type="button" disabled>
              أضف على LinkedIn
            </button>
          </div>
          <p className="crt-actions__note">
            التنزيل وإضافة LinkedIn محتاجين ملف PDF حقيقي — مش مبنيين لسه، والزراير مقفولة لحد ما يشتغلوا.
          </p>
        </div>
        <div className="crt-side">
          <section className="crt-note">
            <h2 className="crt-note__title">ليه دي مش شهادة أي كلام</h2>
            <ul className="crt-note__list">
              <li>مبنية على مسار كامل، مش فيديو واحد.</li>
              <li>مكتوب فيها اللي اتعلمته بالتفصيل.</li>
              <li>رقم تحقق — أي حد يتأكد إنها حقيقية.</li>
              <li>ساعات التعلّم وعدد المصادر جوّاها.</li>
            </ul>
          </section>

          <section className="crt-note crt-note--plain">
            <h2 className="crt-note__title">وكل مرحلة كمان</h2>
            <p className="crt-note__body">مع كل مرحلة بتخلصها بتاخد شارة صغيرة بتتعلّق في الشهادة دي.</p>
            <Link className="btn btn--block" href="/app/me/badges">
              شوف شاراتك
            </Link>
          </section>
        </div>

      </div>
    </div>
  );
}
