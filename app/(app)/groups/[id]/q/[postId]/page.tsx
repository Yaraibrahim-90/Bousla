import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import { DeleteButton, PostForm } from "@/components/GroupForms";
import { ago } from "@/lib/ago";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Question({ params }: { params: Promise<{ id: string; postId: string }> }) {
  const { id, postId } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from("group_posts").select("id,user_id,author_name,body,created_at").eq("id", postId).eq("group_id", id).maybeSingle();
  if (!p) notFound();
  const [{ data: g }, { data: rs }] = await Promise.all([
    sb.from("groups").select("owner_id").eq("id", id).maybeSingle(),
    sb.from("group_replies").select("id,user_id,author_name,body,created_at").eq("post_id", postId).order("created_at"),
  ]);
  const isOwner = g?.owner_id === user!.id;
  return (
    <>
      <div className="row"><BackButton href={`/groups/${id}`} /><h1 style={{ fontSize: 22 }}>السؤال</h1></div>
      <div className="card card-selected" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 16, lineHeight: 1.8, fontWeight: 700, whiteSpace: "pre-wrap" }}>{p.body}</span>
        <span className="row" style={{ justifyContent: "space-between", fontSize: 12 }}><span>{p.author_name || "—"} · {ago(p.created_at)}</span>{p.user_id === user!.id || isOwner ? <DeleteButton table="group_posts" id={p.id} after={`/groups/${id}`} /> : null}</span>
      </div>
      <b>{(rs ?? []).length} ردود</b>
      {(rs ?? []).map((r) => (
        <div key={r.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 15, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{r.body}</span>
          <span className="row" style={{ justifyContent: "space-between", fontSize: 12 }}><span className="muted">{r.author_name || "—"} · {ago(r.created_at)}</span>{r.user_id === user!.id || isOwner ? <DeleteButton table="group_replies" id={r.id} /> : null}</span>
        </div>
      ))}
      <PostForm groupId={id} postId={postId} />
    </>
  );
}
