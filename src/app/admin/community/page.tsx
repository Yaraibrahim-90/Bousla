import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";
import { adminCreateChallengeAction, adminCreateGroupAction, adminDeleteCommunityAction } from "@/app/actions/admin-community";

type Challenge = { id: string; title_ar: string; days: number; minutes_per_day: number | null; starts_at: string | null; is_official: boolean | null };
type Group = { id: string; name_ar: string; about_ar: string | null; is_official: boolean | null };

/* item 25: what the admin publishes here shows up for every student on المجتمع */
export default async function AdminCommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string; group?: string; deleted?: string; error?: string }>;
}) {
  const { challenge, group, deleted, error } = await searchParams;
  const { supabase } = await requireAdmin();

  const [challengeRes, groupRes, trackRes] = await Promise.all([
    supabase
      .from("challenges")
      .select("id, title_ar, days, minutes_per_day, starts_at, is_official")
      .order("is_official", { ascending: false }),
    supabase.from("groups").select("id, name_ar, about_ar, is_official").order("is_official", { ascending: false }),
    supabase.from("tracks").select("id, name_ar").order("name_ar"),
  ]);
  const challenges = ((challengeRes.data ?? []) as unknown) as Challenge[];
  const groups = ((groupRes.data ?? []) as unknown) as Group[];
  const tracks = ((trackRes.data ?? []) as unknown) as { id: string; name_ar: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">المجتمع</h1>
        <p className="page-sub">التحديات والمجموعات الرسمية اللي بتظهر لكل الطلاب.</p>
      </div>

      {challenge ? <div className="notice-strip">التحدي الرسمي اتنشر.</div> : null}
      {group ? <div className="notice-strip">المجموعة الرسمية اتنشرت.</div> : null}
      {deleted ? <div className="notice-strip">اتشال من المجتمع.</div> : null}
      {error ? <div className="form-error">مقدرناش نحفظ. جرّب تاني.</div> : null}

      <div className="sub-stack">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">تحدي رسمي جديد</h2>
          </div>
          <form action={adminCreateChallengeAction} className="stack" style={{ maxWidth: 620 }}>
            <div>
              <label className="label" htmlFor="ch-title">اسم التحدي</label>
              <input className="input" id="ch-title" name="title_ar" required />
            </div>
            <div>
              <label className="label" htmlFor="ch-task">المهمة اليومية</label>
              <input className="input" id="ch-task" name="daily_task_ar" />
            </div>
            <div className="adm-filters">
              <div>
                <label className="label" htmlFor="ch-days">عدد الأيام</label>
                <input className="input" id="ch-days" name="days" type="number" min={1} max={365} defaultValue={30} style={{ maxWidth: 120 }} />
              </div>
              <div>
                <label className="label" htmlFor="ch-min">دقايق في اليوم</label>
                <input className="input" id="ch-min" name="minutes_per_day" type="number" min={5} max={240} defaultValue={20} style={{ maxWidth: 120 }} />
              </div>
              <div>
                <label className="label" htmlFor="ch-start">يبدأ في</label>
                <input className="input" id="ch-start" name="starts_at" type="date" style={{ maxWidth: 180 }} />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="ch-track">على مسار (اختياري)</label>
              <select className="input" id="ch-track" name="track_id" defaultValue="">
                <option value="">كل المسارات</option>
                {tracks.map((track) => (
                  <option key={track.id} value={track.id}>{track.name_ar}</option>
                ))}
              </select>
            </div>
            <button className="btn btn--primary btn--sm" type="submit">انشر التحدي</button>
          </form>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">مجموعة رسمية جديدة</h2>
          </div>
          <form action={adminCreateGroupAction} className="stack" style={{ maxWidth: 620 }}>
            <div>
              <label className="label" htmlFor="gr-name">اسم المجموعة</label>
              <input className="input" id="gr-name" name="name_ar" required />
            </div>
            <div>
              <label className="label" htmlFor="gr-about">عن إيه؟</label>
              <textarea className="input" id="gr-about" name="about_ar" rows={2} />
            </div>
            <div>
              <label className="label" htmlFor="gr-track">على مسار (اختياري)</label>
              <select className="input" id="gr-track" name="track_id" defaultValue="">
                <option value="">كل المسارات</option>
                {tracks.map((track) => (
                  <option key={track.id} value={track.id}>{track.name_ar}</option>
                ))}
              </select>
            </div>
            <button className="btn btn--primary btn--sm" type="submit">انشر المجموعة</button>
          </form>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">الموجود دلوقتي</h2>
          </div>
          {challenges.length ? (
            <div className="adm-list">
              {challenges.map((row) => (
                <div className="adm-row" key={row.id}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{row.title_ar}</div>
                    <div className="adm-row__meta">
                      {[countAr(row.days, nouns.day), row.minutes_per_day ? `${ar(row.minutes_per_day)} د` : ""]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <span className="adm-pill">{row.is_official ? "رسمي" : "طالب"}</span>
                  <form action={adminDeleteCommunityAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="table" value="challenges" />
                    <button className="btn btn--sm" type="submit">حذف</button>
                  </form>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">مفيش تحديات لسه.</p>
          )}
          {groups.length ? (
            <div className="adm-list" style={{ marginTop: 12 }}>
              {groups.map((row) => (
                <div className="adm-row" key={row.id}>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{row.name_ar}</div>
                    <div className="adm-row__meta">{row.about_ar ?? ""}</div>
                  </div>
                  <span className="adm-pill">{row.is_official ? "رسمية" : "طلبة"}</span>
                  <form action={adminDeleteCommunityAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="table" value="groups" />
                    <button className="btn btn--sm" type="submit">حذف</button>
                  </form>
                </div>
              ))}
            </div>
          ) : (
            <p className="me-empty">مفيش مجموعات لسه.</p>
          )}
        </section>
      </div>
    </div>
  );
}
