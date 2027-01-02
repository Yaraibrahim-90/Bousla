import Link from "next/link";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

type Challenge = { id: string; title_ar: string; days: number | null; starts_at: string | null };
type Checkin = { user_id: string; day_on: string; note_ar?: string | null };

const DAY_MS = 86400000;

function initialOf(name: string): string {
  const clean = (name ?? "").trim();
  if (!clean) return "ط";
  const withoutAl = clean.startsWith("ال") && clean.length > 2 ? clean.slice(2) : clean;
  const match = withoutAl.match(/[\u0621-\u064A]/);
  return match ? match[0] : "ط";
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

/* one member inside one challenge: their days and their own words, read only */
export default async function ChallengeMemberPage({
  params,
}: {
  params: Promise<{ id: string; userId: string }>;
}) {
  const { id, userId } = await params;
  const { supabase } = await requireUser();

  const { data: challengeRow } = await supabase
    .from("challenges")
    .select("id, title_ar, days, starts_at")
    .eq("id", id)
    .maybeSingle();
  const challenge = challengeRow as Challenge | null;
  if (!challenge) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">التحدي</h1>
          <p className="page-sub">مفيش تحدي بالرقم ده</p>
        </div>
      </div>
    );
  }

  const { data: memberRow } = await supabase
    .from("challenge_members")
    .select("user_id")
    .eq("challenge_id", id)
    .eq("user_id", userId)
    .maybeSingle();
  const isMember = Boolean(memberRow);

  const { data: profileRow } = await supabase.from("profiles").select("id, name").eq("id", userId).maybeSingle();
  const name = (((profileRow as { name: string | null } | null)?.name ?? "").trim()) || "طالب";

  const { data: checkinRows } = await supabase
    .from("challenge_checkins")
    .select("*")
    .eq("challenge_id", id)
    .eq("user_id", userId)
    .order("day_on", { ascending: false });
  const checkins = (checkinRows ?? []) as Checkin[];

  const days = challenge.days ?? 30;
  const firstDay = challenge.starts_at ? challenge.starts_at.slice(0, 10) : (checkins.length ? checkins[checkins.length - 1].day_on : null);
  const dayNumberOf = (day: string) =>
    firstDay ? Math.max(1, Math.round((new Date(`${day}T00:00:00Z`).getTime() - new Date(`${firstDay}T00:00:00Z`).getTime()) / DAY_MS) + 1) : 1;
  const doneDays = new Set(checkins.map((row) => dayNumberOf(row.day_on)));
  const streak = longestRun(checkins.map((row) => dayNumberOf(row.day_on)));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{`${name} في ${challenge.title_ar}`}</h1>
        <p className="page-sub">{`${ar(doneDays.size)} من ${ar(days)} · ${challenge.starts_at ? "تحدي بدأ" : "تحدي مفتوح"}`}</p>
      </div>

      {!isMember ? (
        <div className="empty-box">
          <p className="empty-box__title">مش عضو في التحدي ده</p>
          <p className="empty-box__body">العضو ده مش جوه التحدي، فمفيش أيام تتحسب.</p>
        </div>
      ) : (
        <>
          <section className="me-card" style={{ marginBottom: 14 }}>
            <div className="mem-top">
              <span className="squad__avatar" aria-hidden="true">{initialOf(name)}</span>
              <span className="mem-top__name">{name}</span>
              <span className="mem-top__meta">{`${ar(doneDays.size)} من ${ar(days)}`}</span>
            </div>
            <div className="cmt-days">
              {Array.from({ length: days }, (_, index) => {
                const day = index + 1;
                return (
                  <span className={`cmt-day${doneDays.has(day) ? " is-done" : ""}`} key={day}>
                    {ar(day)}
                  </span>
                );
              })}
            </div>
          </section>

          <div className="me-stats" style={{ marginBottom: 14 }}>
            <div className="me-stat">
              <span className="me-stat__num">{doneDays.size ? ar(doneDays.size) : "لسه"}</span>
              <span className="me-stat__label">يوم خلصه</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{streak ? ar(streak) : "لسه"}</span>
              <span className="me-stat__label">أطول ستريك</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{ar(Math.max(0, days - doneDays.size))}</span>
              <span className="me-stat__label">يوم فاضل</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{countAr(doneDays.size, nouns.day)}</span>
              <span className="me-stat__label">المجموع</span>
            </div>
          </div>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">كتب إيه في كل يوم</h2>
            </div>
            {checkins.length ? (
              <div className="daylog">
                {checkins.map((row) => (
                  <div className="daylog__row" key={row.day_on}>
                    <span className="daylog__day">{`يوم ${ar(dayNumberOf(row.day_on))}`}</span>
                    <span className="daylog__note">{row.note_ar || "من غير ملاحظة"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">لسه مسجلش أي يوم.</p>
            )}
          </section>
        </>
      )}

      <div className="adm-filters" style={{ marginTop: 14 }}>
        <Link className="adm-chip" href={`/app/community/challenge/${id}`}>
          رجوع للتحدي
        </Link>
      </div>
    </div>
  );
}
