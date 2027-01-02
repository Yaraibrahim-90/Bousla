import Link from "next/link";
import { joinGroupAction, leaveGroupAction, postToGroupAction } from "@/app/actions/community";
import { GroupComposer } from "@/components/GroupComposer";
import { CopyLink } from "@/components/CopyLink";
import { requireUser } from "@/lib/data";
import { ar, countAr, nouns, shortDateLabel } from "@/lib/format";

type Group = {
  id: string;
  name_ar: string;
  about_ar: string | null;
  is_official: boolean | null;
  track_id: string | null;
  created_at: string;
  agreed_ar?: string | null;
  kind?: string | null;
  join_mode?: string | null;
  write_mode?: string | null;
  rules_ar?: string[] | null;
};

const JOIN_LABEL: Record<string, string> = { track: "أي حد في المسار", link: "بالينك", invite: "بدعوة بس", owner: "أنا بس" };
const WRITE_LABEL: Record<string, string> = { all: "الكل بيكتب", link: "بالينك", invite: "بدعوة بس" };
type Post = { id: string; user_id: string; body: string; created_at: string };

/* the badge letter comes from the group's own name; «ال» is skipped so every group is not «ا» */
function initialOf(name: string): string {
  const clean = (name ?? "").trim();
  if (!clean) return "م";
  /* the first Arabic letter of the name itself, never a slug or a latin fallback */
  const withoutAl = clean.startsWith("ال") && clean.length > 2 ? clean.slice(2) : clean;
  const match = withoutAl.match(/[\u0621-\u064A]/);
  return match ? match[0] : "م";
}

export default async function GroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; joined?: string; left?: string; error?: string }>;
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

  let memberRows: unknown = (await supabase.from("group_members").select("user_id, role, last_seen_at").eq("group_id", id)).data;
  if (!memberRows) {
    memberRows = (await supabase.from("group_members").select("user_id, role").eq("group_id", id)).data;
  }
  const members = ((memberRows ?? []) as unknown) as { user_id: string; role: string; last_seen_at?: string | null }[];
  const isMember = members.some((row) => row.user_id === user.id);
  /* presence: stamped when a member opens the page, not on every request */
  if (isMember) {
    await supabase
      .from("group_members")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("group_id", id)
      .eq("user_id", user.id);
  }
  const seenLabel = (value?: string | null) => {
    if (!value) return null;
    const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
    if (minutes <= 5) return { online: true, label: "دلوقتي" };
    if (minutes < 60) return { online: false, label: `آخر نشاط من ${countAr(minutes, nouns.minute)}` };
    const hours = Math.round(minutes / 60);
    if (hours < 24) return { online: false, label: `آخر نشاط من ${countAr(hours, nouns.hour)}` };
    return { online: false, label: `آخر نشاط ${shortDateLabel(value)}` };
  };

  let trackName: string | null = null;
  let stageName: string | null = null;
  if (group.track_id) {
    const [trackRes, stageRes] = await Promise.all([
      supabase.from("tracks").select("name_ar").eq("id", group.track_id).maybeSingle(),
      supabase.from("stages").select("name_ar").eq("track_id", group.track_id).order("ord").limit(1).maybeSingle(),
    ]);
    trackName = (trackRes.data as { name_ar: string } | null)?.name_ar ?? null;
    stageName = (stageRes.data as { name_ar: string } | null)?.name_ar ?? null;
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

  let { data: postRows } = isMember
    ? await supabase.from("group_posts").select("id, user_id, body, created_at, reply_to").eq("group_id", id).order("created_at", { ascending: false }).limit(50)
    : { data: [] as (Post & { reply_to?: string | null })[] };
  if (isMember && !postRows) {
    ({ data: postRows } = await supabase.from("group_posts").select("id, user_id, body, created_at").eq("group_id", id).order("created_at", { ascending: false }).limit(50));
  }
  const allPosts = ((postRows ?? []) as unknown) as (Post & { reply_to?: string | null })[];
  const posts = allPosts;
  const postById = new Map(allPosts.map((row) => [row.id, row]));

  return (
    <div className="page">
      <div className={`page-head${isMember ? " page-head--tight" : ""}`} style={isMember ? { display: "none" } : undefined}>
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

      {flags.created ? (
        <div className="notice-strip">المجموعة اتعملت. ابعت اللينك لأصحابك ينضموا.</div>
      ) : null}
      {flags.joined ? <div className="notice-strip">بقيت عضو في المجموعة — المناقشة مفتوحة ليك.</div> : null}
      {flags.left ? <div className="notice-strip">سيبت المجموعة.</div> : null}
      {flags.error ? <div className="notice-strip">{decodeURIComponent(flags.error)}</div> : null}

      {isMember ? (
        <section className="grp-band">
          <span className="grp-band__mark" lang="ar" dir="rtl" aria-hidden="true">
            {initialOf(group.name_ar)}
          </span>
          <span className="grp-band__text">
            <b className="grp-band__name">{group.name_ar}</b>
            <span className="grp-band__meta">
              {`${countAr(members.length, nouns.student)} · ${group.is_official ? "مجموعة رسمية" : "مجموعة طلبة"}`}
              {group.join_mode ? ` · يدخل ${JOIN_LABEL[group.join_mode] ?? group.join_mode}` : ""}
              {group.write_mode ? ` · ${WRITE_LABEL[group.write_mode] ?? group.write_mode}` : ""}
            </span>
          </span>
          <span className="grp-band__actions">
            <CopyLink label="دعوة" />
            <form action={leaveGroupAction}>
              <input type="hidden" name="group_id" value={group.id} />
              <button className="grp-head__link" type="submit">
                سيب
              </button>
            </form>
          </span>
          {group.rules_ar && group.rules_ar.length ? (
            <span className="grp-band__rules">
              {group.rules_ar.map((rule) => (
                <span className="grp-rule" key={rule}>{rule}</span>
              ))}
            </span>
          ) : null}
        </section>
      ) : null}

      {!isMember ? (
      <section className="cmt-banner">
        <div className="cmt-banner__top">
          <span className="cmt-banner__title">{group.name_ar}</span>
          <span className="cmt-banner__count">
            <b>{ar(members.length)}</b>
            <span>عضو</span>
          </span>
        </div>
        <p className="cmt-banner__meta">
          {[
            group.about_ar || "مجموعة على نفس المسار، بنسأل ونتابع مع بعض.",
            trackName ? `مرتبط بمسار ${trackName}` : null,
            `اتعملت ${shortDateLabel(group.created_at)}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="cmt-banner__foot">
          {isMember ? (
            <>
              <a className="btn btn--primary" href="#ask">
                اسأل سؤال
              </a>
              <form action={leaveGroupAction}>
                <input type="hidden" name="group_id" value={group.id} />
                <button className="btn" type="submit">
                  سيب المجموعة
                </button>
              </form>
              <CopyLink label="دعوة للمجموعة" />
            </>
          ) : (
            <form action={joinGroupAction}>
              <input type="hidden" name="group_id" value={group.id} />
              <button className="btn btn--primary" type="submit">
                انضم للمجموعة
              </button>
            </form>
          )}
        </div>
      </section>
      ) : null}

      <div className={`cmt-cols${isMember ? " cmt-cols--rail" : ""}`}>
        <div className="cmt-col cmt-col--wide">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المناقشة</h2>
            </div>
            {isMember ? (
              <>
                {posts.length ? (
                  <div className="cmt-posts">
                    {posts.map((post) => (
                      <article className="bubble" key={post.id}>
                        <div className="cmt-post__head">
                          <span className="cmt-post__avatar" aria-hidden="true">
                            {(post.user_id === user.id ? "أ" : (names.get(post.user_id) ?? "ع").slice(0, 1))}
                          </span>
                          <span className="cmt-post__name">{post.user_id === user.id ? "أنت" : names.get(post.user_id) || "عضو"}</span>
                          <span className="cmt-post__meta">{shortDateLabel(post.created_at)}</span>
                        </div>
                        {post.reply_to && postById.get(post.reply_to) ? (
                          <p className="cmt-post__quote">
                            {`رد على ${postById.get(post.reply_to)!.user_id === user.id ? "أنت" : names.get(postById.get(post.reply_to)!.user_id) || "عضو"}: ${postById.get(post.reply_to)!.body}`}
                          </p>
                        ) : null}
                        <p className="bubble__body">{post.body}</p>
                        <details className="cmt-reply">
                          <summary className="cmt-reply__toggle">رد</summary>
                          <GroupComposer groupId={group.id} replyTo={post.id} />
                        </details>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="me-empty">مفيش بوستات لسه — أول واحد يكتب هو انت.</p>
                )}

                <div id="ask">
                  <GroupComposer groupId={group.id} />
                </div>
              </>
            ) : (
              <p className="me-empty">انضم للمجموعة عشان تشوف المناقشة وتكتب معاهم.</p>
            )}
          </section>
        </div>

        <div className="cmt-col">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">بتدرسوا من إيه</h2>
            </div>
            <p className="me-empty">
              {trackName
                ? `${trackName}${stageName ? ` · بادئين من ${stageName}` : ""}`
                : "المجموعة مفتوحة لأي مسار — أول ما حد يحدد مسار، هيظهر هنا."}
            </p>
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">{`الأعضاء (${ar(members.length)})`}</h2>
            </div>
            {members.length ? (
              <div className="cmt-lb">
                {members.map((row, index) => (
                  <div className="cmt-lb__row" key={row.user_id}>
                    <span className={`cmt-lb__rank${seenLabel(row.last_seen_at)?.online ? " is-online" : ""}`}>
                      {seenLabel(row.last_seen_at)?.online ? "●" : ar(index + 1)}
                    </span>
                    <span className="cmt-lb__name">
                      {row.user_id === user.id ? "أنت" : names.get(row.user_id) || "عضو"}
                      {seenLabel(row.last_seen_at) ? <span className="cmt-lb__note">{` · ${seenLabel(row.last_seen_at)!.label}`}</span> : null}
                    </span>
                    <span className="cmt-lb__days">{row.role === "owner" ? "صاحبها" : "عضو"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="me-empty">مفيش أعضاء لسه.</p>
            )}
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المجموعة</h2>
            </div>
            <p className="me-empty">مجموعة ناس بتذاكر نفس المسار — كلام وأسئلة، مش تحدي ولا ترتيب.</p>
            <div style={{ marginTop: 14 }}>
              <Link className="adm-chip" href="/app/community?tab=groups">
                كل المجموعات
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
