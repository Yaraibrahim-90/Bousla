"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const area = { minHeight: 90, padding: 12, border: "2px solid var(--ink)", borderRadius: 14, background: "#fff", fontFamily: "inherit", fontSize: 15, color: "var(--ink)", resize: "vertical", width: "100%", boxSizing: "border-box" } as const;

export function NewGroupForm({ fields }: { fields: { slug: string; title: string }[] }) {
  const router = useRouter();
  const [v, setV] = useState({ name: "", about: "", field: "" });
  const [pub, setPub] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    if (!v.name.trim()) { setErr("اكتب اسم المجموعة."); return; }
    setBusy(true); setErr("");
    const { data, error } = await supabaseBrowser().rpc("create_group", { p_name: v.name.trim(), p_about: v.about.trim(), p_field: v.field, p_public: pub });
    const row = Array.isArray(data) ? data[0] : data;
    if (error || !row) { setErr("ماقدرتش أعمل المجموعة. جرّب تاني."); setBusy(false); return; }
    router.push(`/groups/${row.id}`);
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label className="field">اسم المجموعة<input value={v.name} maxLength={60} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="مثال: شلة SQL" /></label>
      <label className="field">عن إيه؟ <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>اختياري</span><textarea value={v.about} maxLength={300} onChange={(e) => setV({ ...v, about: e.target.value })} style={area} placeholder="اكتب سطرين عن المجموعة" /></label>
      {fields.length ? (
        <>
          <b style={{ fontSize: 14 }}>مرتبطة بمجال؟ <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>اختياري</span></b>
          <div className="chips">{fields.map((f) => <button key={f.slug} type="button" className="chip" aria-pressed={v.field === f.slug} onClick={() => setV({ ...v, field: v.field === f.slug ? "" : f.slug })}>{f.title}</button>)}</div>
        </>
      ) : null}
      <b style={{ fontSize: 14 }}>مين يقدر يدخلها؟</b>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="chip" aria-pressed={!pub} style={{ flex: 1 }} onClick={() => setPub(false)}>بالدعوة بس</button>
        <button type="button" className="chip" aria-pressed={pub} style={{ flex: 1 }} onClick={() => setPub(true)}>أي حد يقدر يدخل</button>
      </div>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy} onClick={go}>{busy ? "ثانية..." : "اعمل المجموعة"}</button>
    </div>
  );
}

export function JoinPublicButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} className="chip" aria-pressed="false" onClick={async () => { setBusy(true); const { error } = await supabaseBrowser().rpc("join_public_group", { p_id: id }); if (error) { setBusy(false); return; } router.push(`/groups/${id}`); }}>{busy ? "..." : "انضم"}</button>;
}

export function PostForm({ groupId, postId }: { groupId: string; postId?: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    const t = body.trim();
    if (!t) return;
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { error } = postId
      ? await sb.from("group_replies").insert({ post_id: postId, group_id: groupId, body: t.slice(0, 1000) })
      : await sb.from("group_posts").insert({ group_id: groupId, body: t.slice(0, 1000) });
    if (error) { setErr("ماتبعتش. جرّب تاني."); setBusy(false); return; }
    setBody(""); setBusy(false); router.refresh();
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <textarea value={body} maxLength={1000} onChange={(e) => setBody(e.target.value)} style={area} placeholder={postId ? "اكتب ردك..." : "اكتب سؤالك..."} aria-label={postId ? "الرد" : "السؤال"} />
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy || !body.trim()} onClick={go}>{busy ? "ثانية..." : postId ? "ابعت الرد" : "اسأل سؤال"}</button>
    </div>
  );
}

export function DeleteButton({ table, id, after }: { table: "group_posts" | "group_replies"; id: string; after?: string }) {
  const router = useRouter();
  return <button type="button" aria-label="مسح" onClick={async () => { if (!confirm("تمسح؟")) return; const { error } = await supabaseBrowser().from(table).delete().eq("id", id); if (!error) { if (after) router.push(after); router.refresh(); } }} style={{ all: "unset", cursor: "pointer", fontSize: 12, color: "#B3261E", fontWeight: 700 }}>مسح</button>;
}

export function LeaveButton({ id }: { id: string }) {
  const router = useRouter();
  return <button type="button" className="btn btn-ghost" onClick={async () => { if (!confirm("تخرج من المجموعة؟")) return; const sb = supabaseBrowser(); const { data: { user } } = await sb.auth.getUser(); if (!user) return; const { error } = await sb.from("group_members").delete().eq("group_id", id).eq("user_id", user.id); if (!error) { router.push("/groups"); router.refresh(); } }}>اخرج من المجموعة</button>;
}
