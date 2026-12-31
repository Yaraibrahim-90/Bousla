import Link from "next/link";
import { joinChallengeAction } from "@/app/actions/community";
import { CopyLink } from "@/components/CopyLink";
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
    .select("user_id, day_on")
    .eq("challenge_id", id);
  const checkins = (checkinRows ?? []) as { user_id: string; day_on: string }[];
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

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{challenge.title_ar}</h1>
        <p className="page-sub">
          {[
            challenge.is_official ? "رسمي" : "تحدي طالب",
            challenge.days ? countAr(challenge.days, nouns.day) : null,
            challenge.minutes_per_day ? `${ar(challenge.minutes_per_day)} دقيقة في اليوم` : null,
            challenge.starts_at ? `يبدأ ${shortDateLabel(challenge.starts_at)}` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="page-actions">
        <CopyLink />
      </div>

      {flags.created ? (
        <div className="notice-strip">التحدي اتعمل وانت أول واحد جواه. ابعت اللينك لأصحابك ينضموا.</div>
      ) : null}
      {flags.joined ? <div className="notice-strip">انضممت للتحدي.</div> : null}
      {flags.error ? <div className="notice-strip">{decodeURIComponent(flags.error)}</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--peach">
            <h2 className="trk-card__label">المهمة اليومية</h2>
            <p className="trk-card__big">{challenge.daily_task_ar || "مفيش مهمة محددة"}</p>
            <p className="trk-card__meta">
              {challenge.minutes_per_day ? `حوالي ${countAr(challenge.minutes_per_day, nouns.minute)} في اليوم.` : "الوقت مفتوح."}
            </p>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">القواعد</h2>
            {challenge.rules?.length ? (
              <ul className="cmt-rules">
                {challenge.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            ) : (
              <p className="trk-card__meta">التحدي ده من غير قواعد.</p>
            )}
          </section>

        </div>

        <div className="stg">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">{`اللي جوه (${ar(members.length)})`}</h2>
            </div>
            {leaderboard.length ? (
              <div className="adm-list">
                {leaderboard.map((row, index) => (
                  <div className="adm-row adm-row--tight" key={row.user_id}>
                    <span className="adm-row__num">{ar(index + 1)}</span>
                    <div className="adm-row__body">
                      <div className="adm-row__title">
                        {row.user_id === user.id ? "انت" : names.get(row.user_id) || "طالب"}
                      </div>
                      <div className="adm-row__meta">
                        {`${doneBy.get(row.user_id) ? countAr(doneBy.get(row.user_id)!, nouns.day) : "لسه"} · ستريك ${
                          streakBy.get(row.user_id) ? ar(streakBy.get(row.user_id)!) : "لسه"
                        }`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">مفيش حد جوه التحدي لسه.</p>
            )}

          </section>

          <section className="me-card">
            {mine ? (
              <Link className="btn btn--primary btn--block" href={`/app/community/challenge/${challenge.id}/inside`}>
                جوه التحدي
              </Link>
            ) : (
              <form action={joinChallengeAction}>
                <input type="hidden" name="challenge_id" value={challenge.id} />
                <button className="btn btn--primary btn--block" type="submit">
                  انضم للتحدي
                </button>
              </form>
            )}
          </section>

          <div className="adm-filters">
            <Link className="adm-chip" href="/app/community">
              كل التحديات
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
