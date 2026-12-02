"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

type Created = { id: string; code: string };
async function create(args: { kind: "stage" | "free"; name: string; details?: string; stage_key?: string | null; start?: string; end?: string; hours?: number | null; mode?: "against" | "together" }) {
  const { data, error } = await supabaseBrowser().rpc("create_challenge", {
    p_kind: args.kind, p_name: args.name, p_details: args.details ?? "", p_stage_key: args.stage_key ?? null,
    p_start: args.start || null, p_end: args.end || null, p_hours: args.hours ?? null, p_mode: args.mode ?? "against",
  });
  const row = (Array.isArray(data) ? data[0] : data) as Created | undefined;
  return { row, error };
}

/** اختيار مرحلة من اللي المستخدم فيها */
export function StageChallengeForm({ paths }: { paths: { stageKey: string; stageName: string; fieldTitle: string }[] }) {
  const router = useRouter();
  const [pick, setPick] = useState(paths[0]?.stageKey ?? "");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const cur = paths.find((p) => p.stageKey === pick);
  async function go() {
    if (!cur) return;
    setBusy(true); setErr("");
    const { row, error } = await create({ kind: "stage", name: name.trim() || `تحدي ${cur.stageName}`, stage_key: cur.stageKey });
    if (error || !row) { setErr("ماقدرتش أعمل التحدي. جرّب تاني."); setBusy(false); return; }
    router.push(`/challenge/${row.id}/share`);
  }
  if (!paths.length) return <div className="card card-dashed">لسه ماعندكش مرحلة. اختار مرحلة من تقني أو لغات واظبّط مصادرها الأول.</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div role="radiogroup" aria-label="المرحلة" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {paths.map((p) => (
          <button key={p.stageKey} type="button" role="radio" aria-checked={pick === p.stageKey} className="opt" onClick={() => setPick(p.stageKey)}>
            <span className="dot" />
            <span style={{ display: "flex", flexDirection: "column" }}><span className="t" style={{ fontSize: 15 }}>{p.stageName}</span><span className="s">{p.fieldTitle}</span></span>
          </button>
        ))}
      </div>
      <label className="field">اسم التحدي (اختياري)<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder={cur ? `تحدي ${cur.stageName}` : ""} /></label>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy} onClick={go}>{busy ? "ثانية..." : "ابدأ التحدي"}</button>
    </div>
  );
}

/** زرار جوه خطة المرحلة */
export function ChallengeFromStage({ stageKey, stageName }: { stageKey: string; stageName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <>
      <button type="button" className="card" disabled={busy} style={{ borderStyle: "dashed", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 46, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", color: "var(--ink)" }}
        onClick={async () => {
          setBusy(true); setErr("");
          const { row, error } = await create({ kind: "stage", name: `تحدي ${stageName}`.slice(0, 80), stage_key: stageKey });
          if (error || !row) { setErr("ماقدرتش أعمل التحدي. جرّب تاني."); setBusy(false); return; }
          router.push(`/challenge/${row.id}/share`);
        }}>
        {busy ? "ثانية..." : "اتحدى صحابك في المرحلة دي"}
      </button>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
    </>
  );
}

const area = { minHeight: 90, padding: 12, border: "2px solid var(--ink)", borderRadius: 14, background: "#fff", fontFamily: "inherit", fontSize: 15, color: "var(--ink)", resize: "vertical" } as const;
const inp = { height: 46, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 14, background: "#fff", fontFamily: "inherit", fontSize: 15, color: "var(--ink)", width: "100%", boxSizing: "border-box" } as const;

export function FreeChallengeForm() {
  const router = useRouter();
  const [v, setV] = useState({ name: "", details: "", start: "", end: "", hours: "" });
  const [mode, setMode] = useState<"against" | "together">("against");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    if (!v.name.trim()) { setErr("اكتب اسم التحدي."); return; }
    if (v.start && v.end && v.end < v.start) { setErr("تاريخ النهاية قبل البداية."); return; }
    const h = v.hours ? Number(v.hours) : null;
    if (h !== null && !(h > 0 && h <= 10000)) { setErr("عدد الساعات مش مظبوط."); return; }
    setBusy(true); setErr("");
    const { row, error } = await create({ kind: "free", name: v.name.trim(), details: v.details.trim(), start: v.start, end: v.end, hours: h, mode });
    if (error || !row) { setErr("ماقدرتش أعمل التحدي. جرّب تاني."); setBusy(false); return; }
    router.push(`/challenge/${row.id}/share`);
  }
  const seg = (m: "against" | "together", t: string) => <button type="button" className="chip" aria-pressed={mode === m} style={{ flex: 1 }} onClick={() => setMode(m)}>{t}</button>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label className="field">اسم التحدي<input value={v.name} maxLength={80} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="مثال: إنجليزي مع الشلة" /></label>
      <label className="field">تفاصيل <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>اختياري</span><textarea value={v.details} maxLength={500} onChange={(e) => setV({ ...v, details: e.target.value })} placeholder="اكتب الهدف والقواعد بالطريقة اللي تعجبكم..." style={area} /></label>
      <div style={{ display: "flex", gap: 10 }}>
        <label className="field" style={{ flex: 1, fontSize: 13 }}>يبدأ<input type="date" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} style={inp} /></label>
        <label className="field" style={{ flex: 1, fontSize: 13 }}>ينتهي<input type="date" value={v.end} onChange={(e) => setV({ ...v, end: e.target.value })} style={inp} /></label>
      </div>
      <label className="field" style={{ fontSize: 13 }}>أو عدد الساعات <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>لو يوم واحد بس اكتب ساعاته وسيب التواريخ</span><input inputMode="decimal" value={v.hours} onChange={(e) => setV({ ...v, hours: e.target.value.replace(/[^0-9.]/g, "") })} placeholder="مثال: 5" style={inp} /></label>
      <b style={{ fontSize: 14 }}>بتتنافسوا ازاي؟</b>
      <div style={{ display: "flex", gap: 8 }}>{seg("against", "ضد بعض")}{seg("together", "مع بعض")}</div>
      {mode === "together" ? <span className="muted" style={{ fontSize: 12 }}>مع بعض: ساعاتكم كلها بتملا شريط واحد للشلة.</span> : null}
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy} onClick={go}>{busy ? "ثانية..." : "ابدأ التحدي"}</button>
    </div>
  );
}
