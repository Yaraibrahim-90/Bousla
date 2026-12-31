import Link from "next/link";
import { joinGroupAction, postToGroupAction } from "@/app/actions/community";
import { CopyLink } from "@/components/CopyLink";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns, shortDateLabel } from "@/lib/format";

type Group = { id: string; name_ar: string; about_ar: string | null; is_official: boolean | null; track_id: string | null; created_at: string };
type Post = { id: string; user_id: string; body: string; created_at: string };

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; joined?: string; error?: string }>;
}) {
  const { id } = await params;
  const flags = await searchParams;
  const { supabase, user } = await requireUser();

  const { data } = await supabase.from("groups").select("*").eq("id", id).maybeSingle();
  const group = data as Group | null;
  if (!group) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">المجموعات</h1>
          <p className="page-sub">لسه مفيش مجموعات</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">مفيش مجموعة بالاسم ده</p>
          <p className="empty-box__body">أول ما تتعمل مجموعة، هتلاقي هنا بوستاتها وأعضائها.</p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn btn--primary" href="/app/community/groups/new">
              اعمل مجموعة
            </Link>
          </p>
        </div>
      </div>
    );
  }

  const { data: memberRows } = await supabase.from("group_members").select("user_id, role").eq("group_id", id);
  const members = (memberRows ?? []) as { user_id: string; role: string }[];
  const isMember = members.some((row) => row.user_id === user.id);

  let trackName: string | null = null;
  if (group.track_id) {
    const { data: track } = await supabase.from("tracks").select("name_ar").eq("id", group.track_id).maybeSingle();
    trackName = (track as { name_ar: string } | null)?.name_ar ?? null;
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

  const { data: postRows } = isMember
    ? await supabase.from("group_posts").select("id, user_id, body, created_at").eq("group_id", id).order("created_at", { ascending: false }).limit(50)
    : { data: [] as Post[] };
  const posts = (postRows ?? []) as Post[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{group.name_ar}</h1>
        <p className="page-sub">
          {[
            countAr(members.length, nouns.student),
            trackName ? `مجموعة على مسار ${trackName}` : group.is_official ? "مجموعة رسمية" : "مجموعة طلبة",
            `اتعملت ${shortDateLabel(group.created_at)}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="page-actions">
        <CopyLink />
      </div>

      {flags.created ? (
        <div className="notice-strip">المجموعة اتعملت. ابعت اللينك لأصحابك ينضموا.</div>
      ) : null}
      {flags.joined ? <div className="notice-strip">بقيت عضو في المجموعة.</div> : null}
      {flags.error ? <div className="notice-strip">{decodeURIComponent(flags.error)}</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">عن المجموعة</h2>
            <p className="trk-card__meta">{group.about_ar || "مفيش وصف لسه."}</p>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">{`الأعضاء (${ar(members.length)})`}</h2>
            {members.length ? (
              <div className="lsn-idx">
                {members.map((row, index) => (
                  <div className="lsn-idx__row" key={row.user_id}>
                    <span className="lsn-idx__num">{ar(index + 1)}</span>
                    <span className="lsn-idx__title">
                      {row.user_id === user.id ? "انت" : names.get(row.user_id) || "عضو"}
                    </span>
                    <span className="lsn-idx__min">{row.role === "owner" ? "صاحبها" : "عضو"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="trk-card__meta">مفيش أعضاء لسه.</p>
            )}
          </section>

          <section className="trk-card trk-card--peach">
            <h2 className="trk-card__label">تحدي المجموعة</h2>
            <p className="trk-card__meta">مفيش تحدي للمجموعة لسه — أول ما حد يعمل واحد، هيظهر هنا وكل الأعضاء يقدر ينضموا ليه.</p>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">المجموعات بتتفتح إزاي</h2>
            <p className="trk-card__meta">مجموعة واحدة لكل مسار، وكل اللي فيها ماشي على نفس المسار. الأسئلة والملاحظات بتتشارك بينهم.</p>
          </section>

          <div className="adm-filters">
            <Link className="adm-chip" href="/app/community?tab=groups">
              كل المجموعات
            </Link>
          </div>
        </div>

        <div className="stg">
          {isMember ? (
            <>
              <section className="me-card">
                <div className="me-card__head">
                  <h2 className="me-card__title">النقاش</h2>
                </div>
                {posts.length ? (
                  <div className="adm-list">
                    {posts.map((post) => (
                      <div className="adm-row adm-row--tight" key={post.id}>
                        <div className="adm-row__body">
                          <div className="adm-row__title">{post.user_id === user.id ? "انت" : "عضو"}</div>
                          <div className="adm-row__meta">{post.body}</div>
                        </div>
                        <span className="adm-row__date">{shortDateLabel(post.created_at)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="me-empty">مفيش بوستات لسه — أول واحد يكتب هو انت.</p>
                )}
              </section>

              <form action={postToGroupAction} className="me-card">
                <input type="hidden" name="group_id" value={group.id} />
                <label className="adm-form__row">
                  <span>اكتب سؤالك للمجموعة</span>
                  <textarea className="input" name="body" rows={2} placeholder="اكتب سؤالك للمجموعة…" required />
                </label>
                <div className="adm-form__actions">
                  <button className="btn btn--primary" type="submit">
                    ابعت
                  </button>
                </div>
              </form>
            </>
          ) : (
            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">البوستات للأعضاء بس</h2>
              </div>
              <p className="me-empty">انضم للمجموعة عشان تشوف البوستات وتكتب معاهم.</p>
              <form action={joinGroupAction}>
                <input type="hidden" name="group_id" value={group.id} />
                <div className="adm-form__actions">
                  <button className="btn btn--primary" type="submit">
                    انضم للمجموعة
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
