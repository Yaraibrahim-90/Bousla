import Link from "next/link";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns, shortDateLabel } from "@/lib/format";
import { joinChallengeAction } from "@/app/actions/community";

type Challenge = {
  id: string;
  title_ar: string;
  daily_task_ar: string | null;
  minutes_per_day: number | null;
  days: number | null;
  is_official: boolean | null;
  starts_at: string | null;
  track_id: string | null;
};

type Member = { challenge_id: string; user_id: string; current_streak: number | null; days_done: number | null };

type Group = { id: string; name_ar: string; about_ar: string | null; is_official: boolean | null };

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; track?: string }>;
}) {
  const { tab = "challenges", track: trackFilter = "" } = await searchParams;
  const { supabase, user } = await requireUser();

  // these tables are created by the community migration; until it runs the page stays honestly empty
  const [challengeRes, memberRes, groupRes, groupMemberRes, postRes, trackRes] = await Promise.all([
    supabase
      .from("challenges")
      .select("id, title_ar, daily_task_ar, minutes_per_day, days, is_official, starts_at, track_id")
      .order("is_official", { ascending: false })
      .limit(30),
    supabase.from("challenge_members").select("challenge_id, user_id, current_streak, days_done"),
    supabase.from("groups").select("id, name_ar, about_ar, is_official").order("is_official", { ascending: false }).limit(30),
    supabase.from("group_members").select("group_id, user_id"),
    supabase.from("group_posts").select("group_id, created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("tracks").select("id, name_ar").order("sort", { ascending: true }).limit(6),
  ]);
  const challenges = (challengeRes.data ?? []) as Challenge[];
  const members = (memberRes.data ?? []) as Member[];
  const groups = (groupRes.data ?? []) as Group[];
  const groupMembers = ((groupMemberRes?.data ?? []) as { group_id: string; user_id: string }[]) ?? [];
  const lastPost = new Map<string, string>();
  for (const row of (((postRes?.data ?? []) as { group_id: string; created_at: string }[]))) {
    if (!lastPost.has(row.group_id)) lastPost.set(row.group_id, row.created_at);
  }
  const groupCount = new Map<string, number>();
  const myGroups = new Set<string>();
  for (const row of groupMembers) {
    groupCount.set(row.group_id, (groupCount.get(row.group_id) ?? 0) + 1);
    if (row.user_id === user.id) myGroups.add(row.group_id);
  }
  const trackOptions = (trackRes.data ?? []) as { id: string; name_ar: string }[];
  const visible = trackFilter ? challenges.filter((row) => (row as { track_id?: string | null }).track_id === trackFilter) : challenges;

  const myChallengeIds = new Set(members.filter((row) => row.user_id === user.id).map((row) => row.challenge_id));
  const joined = challenges.filter((row) => myChallengeIds.has(row.id));
  const open = challenges.filter((row) => !myChallengeIds.has(row.id));
  const current = joined[0] ?? null;
  const myRow = current ? members.find((row) => row.challenge_id === current.id && row.user_id === user.id) ?? null : null;
  const myDays = myRow?.days_done ?? 0;
  const currentMembers = current ? members.filter((row) => row.challenge_id === current.id) : [];
  const leaderboard = [...currentMembers].sort((a, b) => (b.current_streak ?? 0) - (a.current_streak ?? 0)).slice(0, 8);
  const myRank = Math.max(1, leaderboard.findIndex((row) => row.user_id === user.id) + 1);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">المجتمع</h1>
        <p className="page-sub">تحديات ومجموعات تخليك تكمل مع ناس زيك</p>
      </div>

      <div className="adm-filters">
        <Link className={`adm-chip${tab === "challenges" ? " adm-chip--on" : ""}`} href="/app/community">
          التحديات
        </Link>
        <Link className={`adm-chip${tab === "groups" ? " adm-chip--on" : ""}`} href="/app/community?tab=groups">
          المجموعات
        </Link>
      </div>

      {tab === "groups" ? (
        <div className="stg">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المجموعات</h2>
              <Link className="btn btn--primary btn--sm" href="/app/community/groups/new">
                اعمل مجموعة
              </Link>
            </div>
            {groups.length ? (
              <div className="cmt-join">
                {groups.map((group) => (
                  <article className="cmt-join__card" key={group.id}>
                    <span className={`cmt-join__star${myGroups.has(group.id) ? " is-on" : ""}`} aria-hidden="true">
                      {myGroups.has(group.id) ? "✓" : "★"}
                    </span>
                    <div className="cmt-join__body">
                      <Link className="cmt-join__title" href={`/app/community/group/${group.id}`}>
                        {group.name_ar}
                      </Link>
                      <p className="cmt-join__meta">
                        {[
                          groupCount.get(group.id) ? countAr(groupCount.get(group.id)!, nouns.student) : "لسه مفيش أعضاء",
                          group.is_official ? "رسمية" : "مجموعة طلبة",
                          lastPost.get(group.id) ? `آخر نشاط ${shortDateLabel(lastPost.get(group.id)!)}` : "لسه مفيش كلام",
                        ].join(" · ")}
                      </p>
                      <p className="cmt-join__desc">{group.about_ar || "مجموعة ناس بتذاكر نفس المسار."}</p>
                    </div>
                    <Link className="btn btn--sm" href={`/app/community/group/${group.id}`}>
                      {myGroups.has(group.id) ? "ادخل" : "شوف"}
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="cmt-lb cmt-lb--empty">
                <span className="cmt-banner__star" aria-hidden="true">★</span>
                <p className="cmt-lb__title">لسه مفيش مجموعات</p>
                <p className="me-empty">اعمل أول مجموعة على مسارك وابعت اللينك لأصحابك.</p>
                <Link className="btn btn--primary btn--sm" href="/app/community/groups/new" style={{ marginTop: 10 }}>
                  اعمل مجموعة
                </Link>
              </div>
            )}
          </section>
        </div>
      ) : (
        <>
          {current ? (
            <section className="cmt-banner">
              <div className="cmt-banner__top">
                <span className="cmt-banner__title">{current.title_ar}</span>
                {current.is_official ? <span className="pill pill--sm">رسمي</span> : null}
                <span className="cmt-banner__count">
                  <b>{ar(myDays)}</b>
                  <span>{`من ${ar(current.days ?? 0)}`}</span>
                </span>
              </div>
              <p className="cmt-banner__meta">
                {[
                  current.daily_task_ar,
                  current.days ? `${countAr(current.days, nouns.day)} · ${countAr(current.minutes_per_day ?? 0, nouns.minute)} في اليوم` : null,
                  current.starts_at ? `يبدأ ${shortDateLabel(current.starts_at)}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div className="trk-progress">
                <span style={{ width: `${current.days ? Math.min(100, Math.round((myDays / current.days) * 100)) : 0}%` }} />
              </div>
              <div className="cmt-banner__foot">
                <Link className="btn btn--primary" href={`/app/community/challenge/${current.id}/inside`}>
                  افتح تحدي الأصدقاء
                </Link>
                <span className="cmt-banner__rank">
                  {`مرتبتك ${ar(myRank)} من ${ar(currentMembers.length)} · ${countAr(currentMembers.length, nouns.student)} في شلتك`}
                </span>
              </div>
            </section>
          ) : (
            <section className="cmt-banner cmt-banner--empty">
              <span className="cmt-banner__star" aria-hidden="true">★</span>
              <div>
                <p className="cmt-banner__title">لسه مش في تحدي</p>
                <p className="cmt-banner__meta">اعمل تحدي مع اصحابك، أو انضم لتحدي جاهز — حاجة واحدة في اليوم وخلاص.</p>
              </div>
              <div className="cmt-banner__actions">
                <Link className="btn btn--primary" href="/app/community/new">
                  اعمل تحدي
                </Link>
                <Link className="btn" href="#joinable">
                  انضم لتحدي جاهز
                </Link>
              </div>
            </section>
          )}

          <div className="cmt-cols">
            <div className="cmt-col cmt-col--wide">
              <section className="me-card" id="joinable">
                <div className="me-card__head">
                  <h2 className="me-card__title">
                    {visible.length && visible.every((row) => myChallengeIds.has(row.id)) ? "تحدياتك" : "تحديات تقدر تنضم لها"}
                  </h2>
                </div>
                {visible.length ? (
                  <div className="cmt-join">
                    {visible.map((challenge) => {
                      const joinedThis = myChallengeIds.has(challenge.id);
                      return (
                        <article className="cmt-join__card" key={challenge.id}>
                          {joinedThis ? (
                            <span className="cmt-join__check" aria-label="انت جواه">✓</span>
                          ) : (
                            <span className={`cmt-join__star${challenge.is_official ? " is-on" : ""}`} aria-hidden="true">★</span>
                          )}
                          <div className="cmt-join__body">
                            <Link className="cmt-join__title" href={`/app/community/challenge/${challenge.id}`}>
                              {challenge.title_ar}
                            </Link>
                            <p className="cmt-join__meta">
                              {[
                                challenge.days ? countAr(challenge.days, nouns.day) : null,
                                challenge.minutes_per_day ? `${countAr(challenge.minutes_per_day, nouns.minute)} في اليوم` : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            <p className="cmt-join__desc">{challenge.days ? `حاجة واحدة كل يوم لمدة ${countAr(challenge.days, nouns.day)}` : "حاجة واحدة في اليوم وخلاص."}</p>
                          </div>
                          {joinedThis ? (
                            <Link className="btn btn--sm" href={`/app/community/challenge/${challenge.id}`}>
                              ادخل
                            </Link>
                          ) : (
                            <form action={joinChallengeAction}>
                              <input type="hidden" name="challenge_id" value={challenge.id} />
                              <button className="btn btn--primary btn--sm" type="submit">
                                انضم
                              </button>
                            </form>
                          )}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="me-empty">مفيش تحديات مفتوحة دلوقتي — اعمل واحد وابعت اللينك لأصحابك.</p>
                )}
                <p className="me-empty">كل تحدي بيوعد — أول ما تخلص، يتفتح اللي بعده. مش لازم تخلص كلهم ورا بعض.</p>
              </section>
            </div>
            <div className="cmt-col">
              <section className="me-card">
                <div className="me-card__head">
                  <h2 className="me-card__title">معاك صحابك؟</h2>
                </div>
                <p className="me-empty">اعمل تحدي وابعت اللينك — كلنا نبدأ معاك من يوم ١.</p>
              </section>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
