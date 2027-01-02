import Link from "next/link";
import { checkInChallengeAction, joinChallengeAction } from "@/app/actions/community";
import { CopyLink } from "@/components/CopyLink";
import { ChallengeDays } from "@/components/ChallengeDays";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns, shortDateLabel } from "@/lib/format";

type Challenge = {
  id: string;
  title_ar: string;
  daily_task_ar: string | null;
  minutes_per_day: number | null;
  days: number | null;
  starts_at: string | null;
  rules: string[] | null;
  is_official: boolean | null;
  created_by: string | null;
  track_id: string | null;
};

const DAY_MS = 86400000;

/** day number inside the challenge, 1 = starts_at */
function dayIndexOf(day: string, startsAt: string | null): number {
  if (!startsAt) return 0;
  const start = new Date(`${startsAt.slice(0, 10)}T00:00:00Z`).getTime();
  const at = new Date(`${day}T00:00:00Z`).getTime();
  return Math.round((at - start) / DAY_MS) + 1;
}

function longestRun(indexes: number[]): number {
  const sorted = [...new Set(indexes)].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let previous: number | null = null;
  for (const value of sorted) {
    run = previous !== null && value === previous + 1 ? run + 1 : 1;
    previous = value;
    if (run > best) best = run;
  }
  return best;
}

export default async function ChallengePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ joined?: string; created?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const { supabase, user } = await requireUser();

  const { data } = await supabase.from("challenges").select("*").eq("id", id).maybeSingle();
  const challenge = data as Challenge | null;
  if (!challenge) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">التحديات</h1>
          <p className="page-sub">لسه مفيش تحديات</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">مفيش تحديات لسه</p>
          <p className="empty-box__body">أول ما يتعمل تحدي، هتلاقيه هنا — تقدر تنضم له وتعمل تشيك-إن كل يوم.</p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn btn--primary" href="/app/community/new">
              اعمل تحدي
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const { data: memberRows } = await supabase
    .from("challenge_members")
    .select("user_id, joined_at")
    .eq("challenge_id", id);
  const members = (memberRows ?? []) as { user_id: string; joined_at: string | null }[];
  const mine = members.some((row) => row.user_id === user.id);

  // الأرقام كلها من التسجيلات نفسها — مش من العدادات القديمة على challenge_members
  const { data: checkinRows } = await supabase
    .from("challenge_checkins")
    .select("*")
    .eq("challenge_id", id);
  const checkins = (checkinRows ?? []) as { user_id: string; day_on: string; note_ar?: string | null }[];
  /* the last thing each member wrote about what they did */
  const lastCheckinBy = new Map<string, string>();
  for (const row of checkins) {
    const prev = lastCheckinBy.get(row.user_id);
    if (!prev || String(row.day_on) > prev) lastCheckinBy.set(row.user_id, String(row.day_on));
  }
  const lastCheckin = (userId: string) => lastCheckinBy.get(userId) ?? null;
  const noteBy = new Map<string, string>();
  for (const row of [...checkins].sort((a, b) => String(a.day_on).localeCompare(String(b.day_on)))) {
    if (row.note_ar) noteBy.set(row.user_id, row.note_ar);
  }
  const doneBy = new Map<string, number>();
  const streakBy = new Map<string, number>();
  for (const row of members) {
    const days = checkins
      .filter((c) => c.user_id === row.user_id)
      .map((c) => dayIndexOf(c.day_on, challenge.starts_at));
    doneBy.set(row.user_id, new Set(days).size);
    streakBy.set(row.user_id, longestRun(days));
  }

  const names = new Map<string, string>();
  if (members.length) {
    const { data: people } = await supabase
      .from("profiles")
      .select("id, name")
      .in("id", members.map((row) => row.user_id));
    for (const person of (people ?? []) as { id: string; name: string | null }[]) {
      if (person.name) names.set(person.id, person.name);
    }
  }

  const leaderboard = [...members].sort((a, b) => (doneBy.get(b.user_id) ?? 0) - (doneBy.get(a.user_id) ?? 0));

  /* a challenge made from one of our tracks takes today's task from that plan,
     not from a typed daily_task_ar */
  let planTask: { label: string; trackName: string | null } | null = null;
  if (challenge.track_id) {
    const { data: enrollmentRow } = await supabase
      .from("enrollments")
      .select("id, track_id")
      .eq("user_id", user.id)
      .eq("track_id", challenge.track_id)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const enrollment = enrollmentRow as { id: string } | null;
    const { data: trackRow } = await supabase.from("tracks").select("name_ar").eq("id", challenge.track_id).maybeSingle();
    const trackName = (trackRow as { name_ar: string } | null)?.name_ar ?? null;
    if (enrollment) {
      const { data: taskRow } = await supabase
        .from("day_tasks")
        .select("title_ar, day_index, status")
        .eq("enrollment_id", enrollment.id)
        .neq("status", "done")
        .order("day_index", { ascending: true })
        .limit(1)
        .maybeSingle();
      const task = taskRow as { title_ar: string | null; day_index: number } | null;
      if (task) planTask = { label: task.title_ar ?? `الجزء ${ar(task.day_index)}`, trackName };
      else planTask = { label: "خطة المسار خلصت", trackName };
    } else {
      planTask = { label: "لسه مش في المسار ده", trackName };
    }
  }

  const myDone = doneBy.get(user.id) ?? 0;
  const myStreak = streakBy.get(user.id) ?? 0;
  const myRank = Math.max(1, leaderboard.findIndex((row) => row.user_id === user.id) + 1);
  const days = challenge.days ?? 30;
  const myCheckinDays = checkins.filter((c) => c.user_id === user.id).map((c) => c.day_on).sort();
  const firstDay = challenge.starts_at ? challenge.starts_at.slice(0, 10) : (myCheckinDays[0] ?? null);
  const dayNumberOf = (day: string) =>
    firstDay ? Math.max(1, Math.round((new Date(`${day}T00:00:00Z`).getTime() - new Date(`${firstDay}T00:00:00Z`).getTime()) / 86400000) + 1) : 1;
  const doneDays = new Set(checkins.filter((c) => c.user_id === user.id).map((c) => dayNumberOf(c.day_on)));
  /* the Cairo day, so a check-in at 12:30am still lands on today */
  const todayIsoKey = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const todayIndex = Math.min(days, Math.max(1, firstDay ? Math.round((new Date(`${todayIsoKey}T00:00:00Z`).getTime() - new Date(`${firstDay}T00:00:00Z`).getTime()) / 86400000) + 1 : 1));
  const checkedToday = checkins.some((c) => c.user_id === user.id && c.day_on === todayIsoKey);
  /* her own days, newest first, with the words she wrote */
  const myLog = checkins
    .filter((c) => c.user_id === user.id)
    .sort((a, b) => String(b.day_on).localeCompare(String(a.day_on)));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{challenge.title_ar}</h1>
        <p className="page-sub">
          {mine ? `يومك ${ar(todayIndex)} من ${ar(days)} · ${countAr(leaderboard.length, nouns.student)} معاك` : "اقرا الشروط قبل ما تنضم"}
        </p>
      </div>

      {flags.created && !mine ? (
        <div className="notice-strip">التحدي اتعمل. ابعت اللينك لأصحابك ينضموا.</div>
      ) : null}
      {flags.joined ? <div className="notice-strip">انضممت للتحدي.</div> : null}
      {flags.error ? <div className="notice-strip">{decodeURIComponent(flags.error)}</div> : null}

      {mine ? (
        <div className="chal-head">
          <div className="trk-progress">
            <span style={{ width: `${Math.min(100, Math.round((myDone / days) * 100))}%` }} />
          </div>
          <span className="cmt-banner__rank">{`مرتبتك ${ar(myRank)} من ${ar(leaderboard.length)} · ${ar(myDone)} من ${ar(days)}`}</span>
        </div>
      ) : (
      <section className="cmt-banner">
        <div className="cmt-banner__top">
          {challenge.is_official ? <span className="pill pill--sm">رسمي</span> : null}
          <span className="cmt-banner__title">{challenge.title_ar}</span>
          <span className="cmt-banner__count">
            <b>{ar(mine ? myDone : days)}</b>
            <span>{`من ${ar(days)}`}</span>
          </span>
        </div>
        <p className="cmt-banner__meta">
          {[
            challenge.daily_task_ar,
            !planTask && challenge.minutes_per_day ? `${countAr(challenge.minutes_per_day, nouns.minute)} في اليوم` : null,
            challenge.starts_at ? `بدأنا ${shortDateLabel(challenge.starts_at)}` : "مفتوح دايماً",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {mine ? (
          <div className="trk-progress">
            <span style={{ width: `${Math.min(100, Math.round((myDone / days) * 100))}%` }} />
          </div>
        ) : null}
        <div className="cmt-banner__foot">
          {mine ? (
            <>
              <span className="cmt-banner__rank">{`مرتبتك ${ar(myRank)} من ${ar(leaderboard.length)}`}</span>
            </>
          ) : (
            <form action={joinChallengeAction}>
              <input type="hidden" name="challenge_id" value={challenge.id} />
              <button className="btn btn--primary" type="submit">
                انضم للتحدي
              </button>
            </form>
          )}
          <CopyLink label={mine ? "شاركنا التحدي" : "شارك التحدي"} />
        </div>
      </section>
      )}

      {mine ? (
        <>
          <section className="me-card" style={{ marginBottom: 14 }}>
            <div className="me-card__head">
              <h2 className="me-card__title">أيام التحدي</h2>
              <span className="pill pill--sm">{`يوم ${ar(todayIndex)} من ${ar(days)}`}</span>
            </div>
            <ChallengeDays
              days={days}
              todayIndex={todayIndex}
              done={myLog.map((row) => ({ day: dayNumberOf(row.day_on), note: row.note_ar ?? null }))}
            />
          </section>

          <div className="me-stats" style={{ marginBottom: 14 }}>
            <div className="me-stat">
              <span className="me-stat__num">{myDone ? ar(myDone) : "لسه"}</span>
              <span className="me-stat__label">يوم خلصته</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{myStreak ? ar(myStreak) : "لسه"}</span>
              <span className="me-stat__label">أيام ستريك</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{ar(Math.max(0, days - myDone))}</span>
              <span className="me-stat__label">يوم فاضل</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{`${ar(myRank)}/${ar(leaderboard.length)}`}</span>
              <span className="me-stat__label">مرتبتك</span>
            </div>
          </div>

          <section className="cmt-banner" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <p className="cmt-banner__title">{`تحدي النهاردة: ${planTask ? planTask.label : challenge.daily_task_ar ?? "يوم واحد وخلاص"}`}</p>
              <p className="cmt-banner__meta">
                {planTask
                  ? `من خطة ${planTask.trackName ? `مسار ${planTask.trackName}` : "المسار"} — نفس الجزء اللي في خطتك، علّمه من جوه التحدي.`
                  : challenge.minutes_per_day
                    ? `حوالي ${countAr(challenge.minutes_per_day, nouns.minute)} — علّم يومك من جوه التحدي.`
                    : "علّم يومك من جوه التحدي."}
              </p>
            </div>
            <div className="chal-today__actions" style={{ flexWrap: "wrap" }}>
              <Link className="btn" href={`/app/community/challenge/${challenge.id}/inside`}>
                {planTask ? "ابدأ الجزء" : challenge.minutes_per_day ? `ابدأ ${countAr(challenge.minutes_per_day, nouns.minute)}` : "افتح التحدي"}
              </Link>
              {checkedToday ? (
                <span className="pill pill--sm">اتسجل النهاردة ✓</span>
              ) : (
                <details className="chal-done">
                  <summary className="btn btn--primary">تم</summary>
                  <form action={checkInChallengeAction} className="chal-done__form">
                    <input type="hidden" name="challenge_id" value={challenge.id} />
                    <textarea className="input" name="note" rows={2} placeholder="عملت ايه النهاردة؟" />
                    <button className="btn btn--primary" type="submit">
                      حفظ
                    </button>
                  </form>
                </details>
              )}
            </div>
          </section>
        </>
      ) : null}

      <div className="cmt-cols">
        <div className="cmt-col">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">{mine ? "الشلة" : "لوحة المتصدرين"}</h2>
            </div>
            {leaderboard.length ? (
              <div className="cmt-lb">
                {[...leaderboard]
                  .sort((a, b) => (lastCheckin(b.user_id) ?? "").localeCompare(lastCheckin(a.user_id) ?? ""))
                  .map((row) => {
                    const inner = (
                      <>
                      <span className="squad__avatar" aria-hidden="true">
                        {(row.user_id === user.id ? "أ" : (names.get(row.user_id) ?? "ط").slice(0, 1))}
                      </span>
                      <span className="squad__body">
                        <span className="squad__name">
                          {row.user_id === user.id ? "أنت" : names.get(row.user_id) || "طالب"}
                          <span className="squad__days">{doneBy.get(row.user_id) ? countAr(doneBy.get(row.user_id)!, nouns.day) : "لسه"}</span>
                        </span>
                        <span className="squad__note">
                          {noteBy.get(row.user_id) ?? "لسه مفيش حاجة مكتوبة"}
                        </span>
                      </span>
                      </>
                    );
                    return mine ? (
                      <Link className="squad" href={`/app/community/challenge/${challenge.id}/member/${row.user_id}`} key={row.user_id}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="squad" key={row.user_id}>
                        {inner}
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="me-empty">مفيش حد جوه التحدي لسه — ابعت اللينك لأصحابك.</p>
            )}
          </section>

          {mine ? (
            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">{`لو خلصت ${ar(days)} يوم`}</h2>
              </div>
              <p className="me-empty">شهادة تحدي + شارة على ملفك، وبتفضل معاك في البروفايل.</p>
            </section>
          ) : (
            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">يناسب مين؟</h2>
              </div>
              <p className="me-empty">بنسأل عشان نتأكد إن التحدي ده يناسب مستواك — كل حاجة في مكانها.</p>
            </section>
          )}
        </div>

        <div className="cmt-col cmt-col--wide">
          {mine ? null : (
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">هنلتزم بإيه</h2>
            </div>
            {challenge.rules?.length ? (
              <ul className="cmt-rules">
                {challenge.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            ) : (
              <ul className="cmt-rules">
                <li>{planTask ? "جزء واحد في اليوم من خطتك" : challenge.minutes_per_day ? `${countAr(challenge.minutes_per_day, nouns.minute)} كل يوم، مش أكثر` : "يوم واحد في اليوم"}</li>
                <li>مفيش يوم بيتكرر — الترتيب بعدد الأيام</li>
                <li>أي يوم تفوته، ترجع من اليوم اللي بعده</li>
              </ul>
            )}
          </section>
          )}

          {!mine ? (
            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">لو ختمته</h2>
              </div>
              <p className="me-empty">شهادة تحدي + شارة السريرك، وبتفضل معاك في البروفايل.</p>
              <div className="cmt-days">
                {Array.from({ length: Math.min(days, 30) }, (_, index) => (
                  <span className="cmt-day" key={index}>{ar(index + 1)}</span>
                ))}
              </div>
            </section>
          ) : null}

        </div>
      </div>
    </div>
  );
}
