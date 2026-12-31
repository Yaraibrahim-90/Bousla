import Link from "next/link";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns, shortDateLabel } from "@/lib/format";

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
  const { data: challengeRows } = await supabase
    .from("challenges")
    .select("id, title_ar, daily_task_ar, minutes_per_day, days, is_official, starts_at, track_id")
    .order("is_official", { ascending: false })
    .limit(30);
  const challenges = (challengeRows ?? []) as Challenge[];

  const { data: memberRows } = await supabase
    .from("challenge_members")
    .select("challenge_id, user_id, current_streak, days_done");
  const members = (memberRows ?? []) as Member[];

  const { data: groupRows } = await supabase
    .from("groups")
    .select("id, name_ar, about_ar, is_official")
    .order("is_official", { ascending: false })
    .limit(30);
  const groups = (groupRows ?? []) as Group[];

  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar").order("sort", { ascending: true }).limit(6);
  const trackOptions = (trackRows ?? []) as { id: string; name_ar: string }[];
  const visible = trackFilter ? challenges.filter((row) => (row as { track_id?: string | null }).track_id === trackFilter) : challenges;

  const myChallengeIds = new Set(members.filter((row) => row.user_id === user.id).map((row) => row.challenge_id));
  const joined = challenges.filter((row) => myChallengeIds.has(row.id));
  const open = challenges.filter((row) => !myChallengeIds.has(row.id));
  const current = joined[0] ?? null;
  const currentMembers = current ? members.filter((row) => row.challenge_id === current.id) : [];
  const leaderboard = [...currentMembers].sort((a, b) => (b.current_streak ?? 0) - (a.current_streak ?? 0)).slice(0, 8);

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
        <div className="adm adm--stats">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المجموعات</h2>
            </div>
            {groups.length ? (
              <div className="adm-list">
                {groups.map((group) => (
                  <div className="adm-row adm-row--tight" key={group.id}>
                    <div className="adm-row__body">
                      <div className="adm-row__title">{group.name_ar}</div>
                      <div className="adm-row__meta">{group.about_ar || "مجموعة على نفس المسار"}</div>
                    </div>
                    {group.is_official ? <span className="adm-pill adm-pill--active">رسمية</span> : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">
                لسه مفيش مجموعات. أول ما حد يعمل مجموعة على مسارك، هتلاقيها هنا وتقدر تنضم.
              </p>
            )}
          </section>

          <div className="cmt-bar">
            <Link className="btn btn--sm btn--primary" href="/app/community/groups/new">
              اعمل مجموعة
            </Link>
          </div>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المجموعات بتتفتح إزاي</h2>
            </div>
            <p className="me-empty">
              أي حد في مجموعة بياخد مسار واحد، وكل الناس اللي فيه ماشية على نفس المسار. الأسئلة والملاحظات بتتشارك بينهم.
            </p>
          </section>
        </div>
      ) : (
        <>
          <div className="cmt-bar">
            <div className="adm-filters">
              <Link className={`adm-chip${!trackFilter ? " adm-chip--on" : ""}`} href="/app/community">
                كل المسارات
              </Link>
              {trackOptions.map((track) => (
                <Link
                  key={track.id}
                  className={`adm-chip${trackFilter === track.id ? " adm-chip--on" : ""}`}
                  href={`/app/community?track=${track.id}`}
                >
                  {track.name_ar}
                </Link>
              ))}
            </div>
          </div>

          <div className="adm adm--stats">
            <div className="cmt-grid">
              {visible.length ? (
                visible.map((challenge) => {
                  const joinedThis = myChallengeIds.has(challenge.id);
                  return (
                    <article className="cmt-card" key={challenge.id}>
                      <div className="cmt-card__head">
                        <span className={`adm-pill${challenge.is_official ? " adm-pill--active" : ""}`}>
                          {challenge.is_official ? "رسمي" : "عمله طالب"}
                        </span>
                        {joinedThis ? <span className="adm-pill adm-pill--active">انت جواه</span> : null}
                      </div>
                      <h2 className="cmt-card__title">{challenge.title_ar}</h2>
                      <p className="cmt-card__meta">
                        {[
                          challenge.daily_task_ar,
                          challenge.days ? countAr(challenge.days, nouns.day) : null,
                          challenge.minutes_per_day ? countAr(challenge.minutes_per_day, nouns.minute) : null,
                          challenge.starts_at ? `يبدأ ${shortDateLabel(challenge.starts_at)}` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <Link className="btn btn--sm" href={`/app/community/challenge/${challenge.id}`}>
                        {joinedThis ? "جوه التحدي" : "شوف التفاصيل"}
                      </Link>
                    </article>
                  );
                })
              ) : (
                <section className="me-card">
                  <p className="me-empty">
                    مفيش تحديات هنا لسه. أول ما ينزل تحدي رسمي هتلاقيه في المكان ده، وأي حد يقدر يعمل تحدي وينضم.
                  </p>
                </section>
              )}
            </div>

            <div className="stg">
              <section className="me-card">
                <div className="me-card__head">
                  <h2 className="me-card__title">تحديات صحابك</h2>
                </div>
                <p className="me-empty">
                  لسه مفيش قائمة أصحاب — محتاجين جدول متابعة الأول. لما يبقى فيه، هتشوف هنا التحديات اللي أصحابك جواها.
                </p>
              </section>

              <section className="me-card trk-card--teal">
                <div className="me-card__head">
                  <h2 className="me-card__title">مش لاقي حاجة؟</h2>
                </div>
                <p className="me-empty">اعمل تحدي بنفسك وابعت اللينك لأصحابك — كله يبدأ معاك من يوم ١.</p>
                <Link className="btn btn--primary btn--sm" href="/app/community/new">
                  اعمل تحدي
                </Link>
              </section>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
