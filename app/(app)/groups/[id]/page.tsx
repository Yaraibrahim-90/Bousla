import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import { DeleteButton, LeaveButton, PostForm } from "@/components/GroupForms";
import ShareBox from "@/components/ShareBox";
import { Avatar } from "@/lib/avatars";
import { ago } from "@/lib/ago";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Group({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const { tab } = await searchParams;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: g } = await sb.from("groups").select("*").eq("id", id).maybeSingle();
  if (!g) notFound();
  const [{ data: members }, { data: posts }, { data: replies }] = await Promise.all([
    sb.from("group_members").select("user_id,name,avatar,joined_at").eq("group_id", id).order("joined_at"),
    sb.from("group_posts").select("id,user_id,author_name,body,created_at").eq("group_id", id).order("created_at", { ascending: false }).limit(50),
    sb.from("group_replies").select("post_id").eq("group_id", id),
  ]);
  const isOwner = g.owner_id === user!.id;
  const nReplies = (pid: string) => (replies ?? []).filter((r) => r.post_id === pid).length;
  const showMembers = tab === "members";
  const mk = (on: boolean) => ({ flex: 1, height: 42, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--ink)", borderRadius: 12, fontWeight: 800, fontSize: 14, background: on ? "var(--selected)" : "#fff", boxShadow: on ? "0 3px 0 var(--ink)" : "none" });
  return (
    <>
      <div className="row"><BackButton href="/groups" /><div style={{ display: "flex", flexDirection: "column" }}><h1 style={{ fontSize: 22 }}>{g.name}</h1><span className="muted" style={{ fontSize: 13 }}>{(members ?? []).length} عضو</span></div></div>
      {g.about ? <div className="card" style={{ fontSize: 14, lineHeight: 1.7 }}>{g.about}</div> : null}
      <div style={{ display: "flex", gap: 8 }}>
        <Link href={`/groups/${id}`} style={mk(!showMembers)}>أسئلة</Link>
        <Link href={`/groups/${id}?tab=members`} style={mk(showMembers)}>الأعضاء</Link>
      </div>
      {showMembers ? (
        <>
          {(members ?? []).map((m) => (
            <div key={m.user_id} className="card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px" }}><Avatar k={m.avatar} size={38} /><b style={{ flex: 1 }}>{m.name || "—"}</b>{m.user_id === g.owner_id ? <span style={{ fontSize: 12, fontWeight: 800, color: "var(--teal)" }}>صاحب المجموعة</span> : null}</div>
          ))}
          <b>ادعي حد</b>
          <ShareBox path={`/g/${g.code}`} text={`تعالى انضم لمجموعة ${g.name} على بوصلة`} />
          {!isOwner ? <LeaveButton id={id} /> : null}
        </>
      ) : (
        <>
          {!posts?.length ? <div className="card card-dashed">مفيش أسئلة لسه. كن أول واحد يسأل.</div> : posts.map((p) => (
            <div key={p.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Link href={`/groups/${id}/q/${p.id}`} style={{ fontSize: 15, lineHeight: 1.7, fontWeight: 700 }}>{p.body.length > 220 ? p.body.slice(0, 220) + "…" : p.body}</Link>
              <span className="row" style={{ justifyContent: "space-between", fontSize: 12 }}>
                <span className="muted">{p.author_name || "—"} · {nReplies(p.id)} ردود · {ago(p.created_at)}</span>
                {p.user_id === user!.id || isOwner ? <DeleteButton table="group_posts" id={p.id} /> : null}
              </span>
            </div>
          ))}
          <PostForm groupId={id} />
        </>
      )}
    </>
  );
}
