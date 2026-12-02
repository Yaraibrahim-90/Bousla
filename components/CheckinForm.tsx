"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

type Mine = { hours: number | null; note: string | null } | null;
export default function CheckinForm({ challengeId, today, mine }: { challengeId: string; today: string; mine: Mine }) {
  const router = useRouter();
  const [hours, setHours] = useState(mine?.hours != null ? String(mine.hours) : "");
  const [note, setNote] = useState(mine?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const done = !!mine;
  async function go() {
    const h = hours ? Number(hours) : null;
    if (h !== null && !(h >= 0 && h <= 24)) { setErr("الساعات لازم بين 0 و 24."); return; }
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { error } = await sb.from("challenge_checkins").upsert({ challenge_id: challengeId, user_id: user.id, day: today, hours: h, note: note.trim().slice(0, 200) || null });
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    await fetch("/api/sync", { method: "POST" }).catch(() => {});
    setBusy(false); router.refresh();
  }
  const inp = { height: 46, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 14, background: "#fff", fontFamily: "inherit", fontSize: 15, color: "var(--ink)", width: "100%", boxSizing: "border-box" } as const;
  return (
    <div className="card card-selected" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <b>النهاردة</b>
      <label className="field" style={{ fontSize: 13 }}>كام ساعة ذاكرت؟ <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>اختياري</span><input inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value.replace(/[^0-9.]/g, ""))} style={inp} placeholder="مثال: 2" /></label>
      <label className="field" style={{ fontSize: 13 }}>اتعلمت إيه؟ <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>الشلة بتشوفها</span><input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} style={inp} placeholder="مثال: اتعلمت 15 كلمة جديدة" /></label>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy} onClick={go}>{busy ? "ثانية..." : done ? "حدّث النهاردة ✓" : "عملتها النهاردة"}</button>
    </div>
  );
}
