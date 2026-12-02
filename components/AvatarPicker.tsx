"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AVATARS, Avatar, LockedAvatar } from "@/lib/avatars";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function AvatarPicker({ current, best }: { current: string; best: number }) {
  const router = useRouter();
  const [pick, setPick] = useState(current);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sel = AVATARS.find((a) => a.key === pick) ?? AVATARS[0];
  async function save() {
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { error } = await sb.from("profiles").update({ avatar: pick }).eq("id", user.id);
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    await sb.rpc("refresh_my_identity");
    router.push("/profile"); router.refresh();
  }
  return (
    <>
      <div className="card card-selected" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 14 }}>
        <Avatar k={pick} size={130} /><b style={{ fontSize: 18 }}>{sel.name}</b><span className="muted" style={{ fontSize: 13 }}>دي اللي هتظهر جنب اسمك للكل</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {AVATARS.map((a) => {
          const locked = best < a.need;
          return (
            <button key={a.key} type="button" disabled={locked} aria-pressed={pick === a.key} aria-label={locked ? `${a.name} مقفولة` : a.name} onClick={() => setPick(a.key)} className="card" style={{ padding: "10px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: pick === a.key ? "var(--selected)" : "#fff", boxShadow: pick === a.key ? "var(--shadow-btn)" : "none", cursor: locked ? "default" : "pointer", fontFamily: "inherit", color: "var(--ink)", borderRadius: 18 }}>
              {locked ? <LockedAvatar size={70} /> : <Avatar k={a.key} size={70} />}
              <span style={{ fontSize: 12, fontWeight: 800, color: locked ? "var(--muted)" : "var(--ink)" }}>{locked ? `${a.need} يوم ورا بعض` : a.name}</span>
            </button>
          );
        })}
      </div>
      <span className="muted" style={{ fontSize: 12 }}>الشخصيات الجديدة بتتفتح لما تكمّل أيام ورا بعض. أطول سلسلة ليك لحد دلوقتي: {best} {best === 1 ? "يوم" : "أيام"}.</span>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <div className="spacer" />
      <button className="btn" disabled={busy || pick === current} onClick={save}>{busy ? "ثانية..." : "تمام"}</button>
    </>
  );
}
