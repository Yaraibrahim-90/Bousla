import Link from "next/link";
import { checkInChallengeAction } from "@/app/actions/community";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

type Challenge = {
  id: string;
  title_ar: string;
  daily_task_ar: string | null;
  minutes_per_day: number | null;
  days: number | null;
  starts_at: string | null;
  rules: string[] | null;
};
type Member = { user_id: string; joined_at: string | null };
type Checkin = { user_id: string; day_on: string };

const DAY_MS = 86400000;
const isoDay = (value: Date) => value.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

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

export default async function InsideChallengePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checked?: string; error?: string }>;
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
          <h1 className="page-title">جوه التحدي</h1>
          <p className="page-sub">لسه مفيش تحديات</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">مفيش تحدي تفتحه</p>
          <p className="empty-box__body">انضم لتحدي الأول، وبعدها تلاقي هنا أيامه وتشيك-إن كل يوم.</p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn btn--primary" href="/app/community">
              روح للمجتمع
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
  const members = (memberRows ?? []) as Member[];
  const mine = members.some((row) => row.user_id === user.id);
  if (!mine) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">{challenge.title_ar}</h1>
          <p className="page-sub">انت مش عضو في التحدي ده</p>
        </div>
        <p className="me-empty">انضم من صفحة التحدي الأول.</p>
        <Link className="btn" href={`/app/community/challenge/${challenge.id}`}>
          صفحة التحدي
        </Link>
      </div>
    );
  }

  const { data: checkinRows } = await supabase
    .from("challenge_checkins")
    .select("user_id, day_on")
    .eq("challenge_id", id);
  const checkins = (checkinRows ?? []) as Checkin[];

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

  const today = isoDay(new Date());
  const totalDays = challenge.days ?? 30;
  const todayIndex = dayIndexOf(today, challenge.starts_at);

  const myDays = checkins.filter((row) => row.user_id === user.id).map((row) => dayIndexOf(row.day_on, challenge.starts_at));
  const myDone = new Set(myDays).size;
  const checkedToday = myDays.includes(todayIndex);
  const streak = longestRun(myDays.filter((value) => value <= Math.max(todayIndex, 0)));
  const daysLeft = Math.max(totalDays - Math.max(todayIndex, 0), 0);

  const perMember = members.map((row) => ({
    ...row,
    done: new Set(checkins.filter((c) => c.user_id === row.user_id).map((c) => dayIndexOf(c.day_on, challenge.starts_at))).size,
  }));
  const ranked = [...perMember].sort((a, b) => b.done - a.done);
  const myRank = ranked.findIndex((row) => row.user_id === user.id) + 1;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{challenge.title_ar}</h1>
        <p className="page-sub">
          {[
            todayIndex > 0 && todayIndex <= totalDays ? `يومك ${ar(todayIndex)} من ${ar(totalDays)}` : `التحدي ${ar(totalDays)} يوم`,
            challenge.minutes_per_day ? countAr(challenge.minutes_per_day, nouns.minute) : null,
            challenge.daily_task_ar,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {flags.checked ? <div className="notice-strip">اتسجل النهاردة. كمّل بكرة.</div> : null}
      {flags.error ? <div className="notice-strip">{decodeURIComponent(flags.error)}</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">{"شلتك"}</h2>
            <div className="adm-list">
              {ranked.map((row) => (
                <div className="adm-row adm-row--tight" key={row.user_id}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">
                      {row.user_id === user.id ? "انت" : names.get(row.user_id) || "طالب"}
                    </div>
                    <div className="adm-row__meta">{row.done ? countAr(row.done, nouns.day) : "لسه"}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">قواعد التحدي</h2>
            {challenge.rules?.length ? (
              <ul className="trk-card__meta" style={{ margin: "6px 18px 0 0" }}>
                {challenge.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            ) : (
              <p className="trk-card__meta">لسه مفيش قواعد متحددة للتحدي ده.</p>
            )}
          </section>

          <section className="trk-card trk-card--peach">
            <h2 className="trk-card__label">{`لو خلصت ${ar(totalDays)} يوم`}</h2>
            <p className="trk-card__meta">شهادة تحدي في ملفك + شارة على البروفايل.</p>
          </section>
        </div>

        <div className="stg">
          <section className="me-card trk-card--peach">
            <div className="chal-banner">
              <div className="chal-banner__body">
                <div className="chal-banner__title">{challenge.title_ar}</div>
                <p className="chal-banner__meta">
                  {[
                    challenge.daily_task_ar,
                    challenge.days ? countAr(challenge.days, nouns.day) : null,
                    `بدأ ${challenge.starts_at ? new Date(`${challenge.starts_at.slice(0, 10)}T00:00:00Z`).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }) : "—"}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <div className="chal-bar">
                  <span style={{ width: `${Math.round((myDone / Math.max(totalDays, 1)) * 100)}%` }} />
                </div>
                <p className="chal-banner__meta">{`مركزك ${ar(myRank)} من ${ar(members.length)} · ${streak ? `ستريك ${ar(streak)} يوم` : "لسه مفيش ستريك"}`}</p>
              </div>
              <div className="chal-ring">
                <b>{ar(totalDays)}</b>
                <span>يوم</span>
              </div>
            </div>
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">أيام التحدي</h2>
              <span className="adm-pill">{`${ar(myDone)} من ${ar(totalDays)}`}</span>
            </div>
            <div className="chal-days">
              {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
                const done = myDays.includes(day);
                const isToday = day === todayIndex;
                return (
                  <span
                    key={day}
                    className={`chal-day${done ? " chal-day--on" : ""}${isToday ? " chal-day--today" : ""}`}
                    title={`اليوم ${ar(day)}`}
                  >
                    {ar(day)}
                  </span>
                );
              })}
            </div>
          </section>

          <div className="rdy-stats__grid">
            <div className="rdy-tile">
              <b>{myDone ? ar(myDone) : "لسه"}</b>
              <span>يوم خلصته</span>
            </div>
            <div className="rdy-tile">
              <b>{streak ? ar(streak) : "لسه"}</b>
              <span>أطول ستريك</span>
            </div>
            <div className="rdy-tile">
              <b>{ar(daysLeft)}</b>
              <span>يوم فاضل</span>
            </div>
            <div className="rdy-tile">
              <b>{myRank ? ar(myRank) : "لسه"}</b>
              <span>ترتيبك</span>
            </div>
          </div>

          <section className="me-card trk-card--teal" style={{ alignSelf: "start" }}>
            <div className="me-card__head">
              <h2 className="me-card__title">{`تحدي النهاردة · يوم ${ar(Math.min(Math.max(todayIndex, 1), totalDays))} من ${ar(totalDays)}`}</h2>
            </div>
            <p className="me-empty">{challenge.daily_task_ar || "المهمة اليومية"}</p>
            {checkedToday ? (
              <p className="me-empty">اتسجل النهاردة. كمّل بكرة.</p>
            ) : (
              <form action={checkInChallengeAction} className="cmt-composer" style={{ flexDirection: "column", alignItems: "stretch" }}>
                <input type="hidden" name="challenge_id" value={challenge.id} />
                <textarea className="input" name="note" rows={2} placeholder="عملت ايه النهاردة؟" />
                <button className="btn btn--primary" type="submit">
                  تم
                </button>
              </form>
            )}
          </section>

          <div className="adm-filters">
            <Link className="adm-chip" href={`/app/community/challenge/${challenge.id}`}>
              صفحة التحدي
            </Link>
            <Link className="adm-chip" href="/app/community">
              كل التحديات
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
