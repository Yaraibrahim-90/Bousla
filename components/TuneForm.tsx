"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const HOURS = [30, 60, 90, 120, 180];
const WEEKS = [4, 6, 8, 12];

export default function TuneForm({ stageKey, planHref, total, picks, initial }: { stageKey: string; planHref: string; total: number; picks: { kind: string; title: string }[]; initial: { mode: "daily" | "deadline"; minutes_per_day: number | null; target_days: number | null } | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<"daily" | "deadline">(initial?.mode ?? "daily");
  const [mpd, setMpd] = useState(initial?.minutes_per_day ?? 60);
  const [weeks, setWeeks] = useState(initial?.target_days ? Math.round(initial.target_days / 5) : 4);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const days = mode === "daily" ? Math.max(1, Math.ceil(total / mpd)) : weeks * 5;
  const need = Math.ceil(total / days);
  const hrs = (m: number) => (m % 60 === 0 ? `${m / 60} ساعة` : `${Math.floor(m / 60) ? Math.floor(m / 60) + " ساعة و" : ""}${m % 60} دقيقة`);

  async function go() {
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const { error } = await sb.from("stage_plans").upsert({ user_id: user.id, stage_key: stageKey, mode, minutes_per_day: mode === "daily" ? mpd : null, target_days: mode === "deadline" ? weeks * 5 : null, updated_at: new Date().toISOString() });
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    router.push(planHref);
  }

  return (
    <>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <b style={{ fontSize: 14 }}>اختياراتك</b>
        {picks.map((p) => <div key={p.kind + p.title} style={{ fontSize: 14 }}><b>{p.kind}:</b> {p.title}</div>)}
        <span className="muted" style={{ fontSize: 13 }}>إجمالي المحتوى: حوالي {hrs(Math.round(total))}</span>
      </div>
      <b>تقدر تذاكر كام في اليوم؟</b>
      <div className="chips">{HOURS.map((m) => <button key={m} type="button" className="chip" aria-pressed={mode === "daily" && mpd === m} onClick={() => { setMode("daily"); setMpd(m); }}>{hrs(m)}</button>)}</div>
      <b>أو قول إنت عايز تخلّص في قد إيه</b>
      <div className="chips">{WEEKS.map((w) => <button key={w} type="button" className="chip" aria-pressed={mode === "deadline" && weeks === w} onClick={() => { setMode("deadline"); setWeeks(w); }}>{w} أسابيع</button>)}</div>
      <div className="card card-info" role="status" style={{ fontWeight: 700 }}>
        {mode === "daily" ? `بوقتك ده هتخلّص المرحلة في حوالي ${Math.ceil(days / 5)} أسابيع (${days} يوم دراسة، 5 أيام في الأسبوع).` : `لتخلّص في ${weeks} أسابيع محتاج حوالي ${hrs(need)} في اليوم (5 أيام في الأسبوع).`}
      </div>
      {err ? <div role="alert" className="card" style={{ borderColor: "#B3261E", color: "#B3261E" }}>{err}</div> : null}
      <div className="spacer" />
      <button type="button" className="btn" disabled={busy} onClick={go} style={{ marginBottom: 14 }}>{busy ? "ثانية..." : "ابدأ المرحلة"}</button>
    </>
  );
}
