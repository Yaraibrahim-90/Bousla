import Link from "next/link";
import { BackButton } from "@/components/ui";
import { JoinPublicButton } from "@/components/GroupForms";
import { supabaseServer } from "@/lib/supabase/server";

const COLORS = ["#ffe2b8", "#d6ede7", "#f9dcd3", "#a9d6cc"];

export default async function Groups() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: mm } = await sb.from("group_members").select("group_id").eq("user_id", user!.id);
  const ids = (mm ?? []).map((m) => m.group_id);
  const [{ data: gs }, { data: all }, { data: disc }, { data: fields }] = await Promise.all([
    ids.length ? sb.from("groups").select("id,name,about,field_slug").in("id", ids).order("created_at", { ascending: false }) : Promise.resolve({ data: [] as { id: string; name: string; about: string; field_slug: string | null }[] }),
    ids.length ? sb.from("group_members").select("group_id").in("group_id", ids) : Promise.resolve({ data: [] as { group_id: string }[] }),
    sb.rpc("discover_groups"),
    sb.from("fields").select("slug,title"),
  ]);
  const count = (id: string) => (all ?? []).filter((m) => m.group_id === id).length;
  const fieldName = (slug: string | null) => (fields ?? []).find((f) => f.slug === slug)?.title;
  const others = ((disc ?? []) as { id: string; name: string; about: string; field_slug: string | null; member_count: number; is_member: boolean }[]).filter((g) => !g.is_member);
  return (
    <>
      <div className="row"><BackButton href="/profile" /><h1 style={{ fontSize: 24 }}>مجموعاتي</h1></div>
      {!gs?.length ? <div className="card card-dashed">لسه مش في أي مجموعة. اعمل واحدة أو انضم لمجموعة من تحت.</div> : gs.map((g, i) => (
        <Link key={g.id} href={`/groups/${g.id}`} className="card" style={{ display: "flex", alignItems: "center", gap: 12, background: COLORS[i % 4], padding: "12px 14px" }}>
          <span style={{ width: 40, height: 40, borderRadius: "50%", border: "2px solid var(--ink)", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>{g.name.slice(0, 1)}</span>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 16 }}>{g.name}</b><span style={{ fontSize: 12 }}>{count(g.id)} عضو{fieldName(g.field_slug) ? ` · ${fieldName(g.field_slug)}` : ""}</span></span>
          <b style={{ fontSize: 20 }}>‹</b>
        </Link>
      ))}
      <Link href="/groups/new" className="card" style={{ borderStyle: "dashed", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, borderRadius: 16 }}>+ مجموعة جديدة</Link>
      {others.length ? <b style={{ fontSize: 15 }}>اكتشف مجموعات</b> : null}
      {others.map((g) => (
        <div key={g.id} className="card" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
          <span style={{ width: 40, height: 40, borderRadius: "50%", border: "2px solid var(--ink)", background: "var(--line)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>{g.name.slice(0, 1)}</span>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 15 }}>{g.name}</b><span className="muted" style={{ fontSize: 12 }}>{g.member_count} عضو{fieldName(g.field_slug) ? ` · ${fieldName(g.field_slug)}` : ""}</span></span>
          <JoinPublicButton id={g.id} />
        </div>
      ))}
    </>
  );
}
