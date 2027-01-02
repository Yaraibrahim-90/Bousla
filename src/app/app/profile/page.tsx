import Link from "next/link";
import { requireUser } from "@/lib/data";
import { ar, countAr, minutesLabel, nounFor, nouns } from "@/lib/format";

const DAY_MS = 24 * 60 * 60 * 1000;

function joinedLabel(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" });
}

export default async function ProfilePage() {
  const { supabase, user } = await requireUser();

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("name, email, created_at")
    .eq("id", user.id)
    .maybeSingle();
  const profile = profileRow as { name: string | null; email: string | null; created_at: string | null } | null;

  const { data: enrollRows } = await supabase
    .from("enrollments")
    .select("id, track_id, current_stage_id")
    .eq("user_id", user.id);
  const enrollments = (enrollRows ?? []) as { id: string; track_id: string; current_stage_id: string | null }[];

  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar");
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];

  const { data: stageRows } = await supabase.from("stages").select("id, track_id, ord");
  const stages = (stageRows ?? []) as { id: string; track_id: string; ord: number }[];

  const { data: taskRows } = await supabase
    .from("day_tasks")
    .select("id, status, minutes, done_at, enrollment_id")
    .in("enrollment_id", enrollments.map((row) => row.id).length ? enrollments.map((row) => row.id) : ["00000000-0000-0000-0000-000000000000"]);
  const tasks = (taskRows ?? []) as { id: string; status: string; minutes: number | null; done_at: string | null; enrollment_id: string }[];
  const doneTasks = tasks.filter((task) => task.status === "done");
  const doneMinutes = doneTasks.reduce((sum, task) => sum + (task.minutes ?? 0), 0);

  const { data: progressRows } = await supabase
    .from("stage_progress")
    .select("stage_id, status, enrollment_id")
    .in("enrollment_id", enrollments.map((row) => row.id).length ? enrollments.map((row) => row.id) : ["00000000-0000-0000-0000-000000000000"]);
  const progress = (progressRows ?? []) as { stage_id: string; status: string; enrollment_id: string }[];
  const doneStages = progress.filter((row) => row.status === "done").length;

  const { data: badgeRows } = await supabase
    .from("user_badges")
    .select("id, granted_at, badge:badges ( name_ar, description_ar )")
    .eq("user_id", user.id)
    .order("granted_at", { ascending: false });
  const badges = ((badgeRows ?? []) as unknown as {
    id: string;
    granted_at: string | null;
    badge: { name_ar: string; description_ar: string | null } | null;
  }[]).filter((row) => row.badge);

  const { data: myChallengeRows } = await supabase
    .from("challenge_members")
    .select("challenge_id, current_streak, days_done, challenge:challenges ( id, title_ar, days )")
    .eq("user_id", user.id);
  const myChallenges = ((myChallengeRows ?? []) as unknown as {
    challenge_id: string;
    current_streak: number | null;
    days_done: number | null;
    challenge: { id: string; title_ar: string; days: number | null } | null;
  }[]).filter((row) => row.challenge);

  const { data: myGroupRows } = await supabase
    .from("group_members")
    .select("group_id, role, group:groups ( id, name_ar, is_official )")
    .eq("user_id", user.id);
  const myGroups = ((myGroupRows ?? []) as unknown as {
    group_id: string;
    role: string | null;
    group: { id: string; name_ar: string; is_official: boolean | null } | null;
  }[]).filter((row) => row.group);

  // streak: consecutive days ending today with at least one finished lesson
  const doneDays = new Set(doneTasks.map((task) => (task.done_at ? new Date(task.done_at).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }) : "")));
  let streak = 0;
  for (let i = 0; i < 400; i += 1) {
    const key = new Date(Date.now() - i * DAY_MS).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
    if (doneDays.has(key)) streak += 1;
    else if (i > 0) break;
  }

  const currentTrackId = enrollments[0]?.track_id ?? null;
  const currentTrack = tracks.find((track) => track.id === currentTrackId) ?? null;

  const stats = [
    { value: enrollments.length, label: nounFor(enrollments.length, nouns.track) + " مفتوح" },
    { value: doneTasks.length, label: nounFor(doneTasks.length, nouns.lesson) + " خلصته" },
    { value: Math.round(doneMinutes / 60), label: nounFor(Math.round(doneMinutes / 60), nouns.hour) + " تعلّم" },
    { value: doneStages, label: nounFor(doneStages, nouns.stage) + " خلصتها" },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">ملفي</h1>
        <p className="page-sub">حسابك ومساراتك وشاراتك</p>
      </div>

      <section className="me-card me-card--hero" style={{ marginBottom: 12 }}>
        <div className="adm-prev-head">
          <div className="adm-prev-head__copy">
            <div className="adm-row__title" style={{ fontSize: 24 }}>
              {profile?.name || profile?.email || "طالب"}
            </div>
            <div className="adm-row__meta">
              {[profile?.created_at ? `انضم ${joinedLabel(profile.created_at)}` : null, profile?.email].filter(Boolean).join(" · ")}
            </div>
            <div className="adm-filters" style={{ marginTop: 8 }}>
              {currentTrack ? <span className="adm-chip">{`المسار الحالي: ${currentTrack.name_ar}`}</span> : null}
              <span className="adm-chip">{streak ? `ستريك ${ar(streak)} ${streak === 1 ? "يوم" : "أيام"}` : "ستريكك مبدتيش"}</span>
            </div>
          </div>
          <span className="adm-ava adm-ava--review">{(profile?.name ?? "ط").slice(0, 1)}</span>
        </div>
      </section>

      <div className="adm-ov">
        {stats.map((stat) => (
          <div className="me-stat" key={stat.label}>
            <span className="me-stat__num">{stat.value ? ar(stat.value) : "لسه"}</span>
            <span className="me-stat__label">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="adm adm--stats" style={{ marginTop: 12 }}>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">إنجازاتك</h2>
            <Link className="pill pill--sm" href="/app/me/badges">
              كل شاراتك
            </Link>
          </div>
          <div className="adm-filters" style={{ marginTop: 4 }}>
            {badges.length ? (
              badges.map((row) => (
                <div className="adm-chip" key={row.id} style={{ padding: 10, textAlign: "center" }}>
                  <div aria-hidden style={{ fontSize: 18 }}>★</div>
                  <div>{row.badge?.name_ar}</div>
                  <div className="adm-row__meta">{row.granted_at ? joinedLabel(row.granted_at) : ""}</div>
                </div>
              ))
            ) : (
              <p className="me-empty">لسه مفيش شارات. أول شارة بتاخديها لما مشروعك يتقبل.</p>
            )}
          </div>
          {badges.length ? (
            <p className="me-empty">{badges.map((row) => row.badge?.description_ar).filter(Boolean).join(" · ")}</p>
          ) : null}
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">مساراتك</h2>
          </div>
          {enrollments.length ? (
            <div className="adm-list">
              {enrollments.map((enrollment) => {
                const track = tracks.find((row) => row.id === enrollment.track_id);
                const trackStages = stages.filter((row) => row.track_id === enrollment.track_id);
                const done = progress.filter((row) => row.enrollment_id === enrollment.id && row.status === "done").length;
                const pct = trackStages.length ? Math.round((done / trackStages.length) * 100) : 0;
                return (
                  <Link className="adm-row adm-row--tight" key={enrollment.id} href={`/app/track`}>
                    <div className="adm-row__body">
                      <div className="adm-row__title">{track?.name_ar ?? "مسار"}</div>
                      <div className="adm-row__meta">
                        {trackStages.length
                          ? done === 0 ? `لسه بدأت — ${countAr(trackStages.length, nouns.stage)} في المسار` : `${countAr(done, nouns.stage)} خلصتها من ${ar(trackStages.length)}`
                          : "المراحل لسه مش متسجلة"}
                      </div>
                      <span className="adm-funnel__bar" style={{ marginTop: 6 }}>
                        <i style={{ width: `${pct}%` }} />
                      </span>
                    </div>
                    <span className="adm-pill">{`${ar(pct)}٪`}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="me-empty">لسه مفتحتش مسار. اختار مجال من «تقني» والمسار هيفتح.</p>
          )}
        </section>
      </div>

      <div className="adm adm--stats" style={{ marginTop: 12 }}>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">شهاداتك</h2>
            <Link className="pill pill--sm" href="/app/me/certificate">
              شهادتك
            </Link>
          </div>
          <p className="me-empty">مفيش شهادات لسه — الشهادة بتتفتح لما تخلصي المسار كامل.</p>
          <Link className="btn btn--sm" href="/app/me/share" style={{ marginTop: 10 }}>
            شارك إنجازك
          </Link>
        </section>
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">تحدياتي ومجموعاتي</h2>
            <Link className="pill pill--sm" href="/app/community">
              المجتمع
            </Link>
          </div>
          {myChallenges.length || myGroups.length ? (
            <div className="adm-list">
              {myChallenges.map((row) => {
                const total = row.challenge?.days ?? 0;
                const done = row.days_done ?? 0;
                return (
                  <Link className="adm-row adm-row--tight" key={row.challenge_id} href={`/app/community/challenge/${row.challenge_id}`}>
                    <div className="adm-row__body">
                      <div className="adm-row__title">{row.challenge?.title_ar ?? "تحدي"}</div>
                      <div className="adm-row__meta">
                        {done === 0 ? `لسه بدأت — ${countAr(total, nouns.day)}` : `${countAr(done, nouns.day)} خلصتها من ${ar(total)}`}
                      </div>
                    </div>
                    <span className="adm-pill">تحدي</span>
                  </Link>
                );
              })}
              {myGroups.map((row) => (
                <Link className="adm-row adm-row--tight" key={row.group_id} href={`/app/community/group/${row.group_id}`}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{row.group?.name_ar ?? "مجموعة"}</div>
                    <div className="adm-row__meta">
                      {row.role === "owner" ? "أنت اللي عملتها" : row.group?.is_official ? "مجموعة رسمية" : "مجموعة"}
                    </div>
                  </div>
                  <span className="adm-pill">مجموعة</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="me-empty">لسه مفيش تحديات ولا مجموعات. ابدأ من «المجتمع».</p>
          )}
        </section>

      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href="/app/me">
          مساري
        </Link>
        <Link className="adm-chip" href="/app">
          النهاردة
        </Link>
      </div>
    </div>
  );
}
