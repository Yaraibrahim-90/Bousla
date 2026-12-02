"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export type Q = { id: string; text: string; options: { id: string; text: string }[] };

export default function Quiz({ questions }: { questions: Q[] }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<(string | null)[]>(questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const q = questions[i];
  const last = i === questions.length - 1;

  async function finish() {
    setBusy(true); setErr("");
    const { error } = await supabaseBrowser().rpc("submit_quiz", { opts: picked });
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    router.push("/tech/results");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: "calc(100dvh - 120px)" }}>
      <div className="row" style={{ gap: 14 }}>
        <button type="button" className="back" aria-label="رجوع" onClick={() => (i === 0 ? router.push("/tech") : setI(i - 1))}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" transform="scale(-1 1) translate(-24 0)" /></svg>
        </button>
        <div style={{ flex: 1, display: "flex", gap: 6 }}>
          {questions.map((_, k) => <div key={k} style={{ flex: 1, height: 8, borderRadius: 4, background: k < i ? "var(--teal)" : k === i ? "var(--orange)" : "var(--line)" }} />)}
        </div>
        <span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>{i + 1} من {questions.length}</span>
      </div>
      <h1 style={{ fontSize: 24, lineHeight: 1.4, margin: "8px 0 0" }}>{q.text}</h1>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>اختار الأقرب ليك. مفيش إجابة غلط.</p>
      <div role="radiogroup" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {q.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={picked[i] === o.id} className="opt" onClick={() => setPicked(picked.map((p, k) => (k === i ? o.id : p)))}>
            <span className="dot" /><span className="t">{o.text}</span>
          </button>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      {err ? <div className="card card-info">{err}</div> : null}
      <button type="button" className="btn" disabled={!picked[i] || busy} onClick={() => (last ? finish() : setI(i + 1))}>{last ? (busy ? "ثانية..." : "شوف الترشيح") : "التالي"}</button>
    </div>
  );
}
