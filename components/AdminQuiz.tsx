"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { parseScores, scoresText } from "@/lib/quiz";

type Q = { id: string; text: string; position: number; active: boolean };
type O = { id: string; question_id: string; text: string; position: number; scores: Record<string, number> };
const input = { height: 40, padding: "0 10px", border: "2px solid var(--ink)", borderRadius: 10, fontSize: 14, fontFamily: "inherit", background: "#fff", width: "100%", boxSizing: "border-box" } as const;
const small = { height: 34, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 10, background: "#fff", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" } as const;

function Opt({ o, onDone }: { o: O; onDone: (m: string) => void }) {
  const [t, setT] = useState(o.text);
  const [sc, setSc] = useState(scoresText(o.scores));
  const parsed = parseScores(sc);
  const dirty = t !== o.text || sc !== scoresText(o.scores);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 8, border: "1.5px solid var(--line)", borderRadius: 12 }}>
      <input style={input} value={t} onChange={(e) => setT(e.target.value)} />
      <input style={{ ...input, direction: "ltr" }} value={sc} onChange={(e) => setSc(e.target.value)} placeholder="python:3, ui-design:2" />
      <div style={{ display: "flex", gap: 6 }}>
        {dirty ? <button style={{ ...small, background: "var(--orange)" }} disabled={!parsed || !t.trim()} onClick={async () => { const { error } = await supabaseBrowser().from("quiz_options").update({ text: t.trim(), scores: parsed }).eq("id", o.id); onDone(error ? error.message : "اتحفظ"); }}>احفظ</button> : null}
        {!parsed ? <span style={{ color: "#b00020", fontSize: 12 }}>الصيغة: slug:رقم، مفصولين بفاصلة</span> : null}
        <button style={{ ...small, color: "#b00020" }} onClick={async () => { if (!confirm("مسح الاختيار؟")) return; const { error } = await supabaseBrowser().from("quiz_options").delete().eq("id", o.id); onDone(error ? error.message : "اتمسح"); }}>مسح</button>
      </div>
    </div>
  );
}

function Question({ q, opts, onDone }: { q: Q; opts: O[]; onDone: (m: string) => void }) {
  const [t, setT] = useState(q.text);
  const [nt, setNt] = useState("");
  const sb = supabaseBrowser();
  return (
    <div style={{ border: "2px solid var(--ink)", borderRadius: 16, background: "#fff", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
      <input style={{ ...input, fontWeight: 800 }} value={t} onChange={(e) => setT(e.target.value)} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {t !== q.text && t.trim() ? <button style={{ ...small, background: "var(--orange)" }} onClick={async () => { const { error } = await sb.from("quiz_questions").update({ text: t.trim() }).eq("id", q.id); onDone(error ? error.message : "اتحفظ"); }}>احفظ السؤال</button> : null}
        <button style={small} onClick={async () => { const { error } = await sb.from("quiz_questions").update({ active: !q.active }).eq("id", q.id); onDone(error ? error.message : q.active ? "اتقفل" : "اتفتح"); }}>{q.active ? "شغّال" : "مقفول"}</button>
        <button style={{ ...small, color: "#b00020" }} onClick={async () => { if (!confirm("مسح السؤال باختياراته؟")) return; const { error } = await sb.from("quiz_questions").delete().eq("id", q.id); onDone(error ? error.message : "اتمسح"); }}>مسح</button>
      </div>
      {opts.map((o) => <Opt key={o.id + o.text + scoresText(o.scores)} o={o} onDone={onDone} />)}
      <div style={{ display: "flex", gap: 6 }}>
        <input style={input} value={nt} onChange={(e) => setNt(e.target.value)} placeholder="اختيار جديد" />
        <button style={{ ...small, background: "var(--orange)" }} disabled={!nt.trim()} onClick={async () => { const { error } = await sb.from("quiz_options").insert({ question_id: q.id, text: nt.trim(), position: opts.length + 1, scores: {} }); if (!error) setNt(""); onDone(error ? error.message : "اتضاف (ضيفي النقاط بعده)"); }}>ضيف</button>
      </div>
    </div>
  );
}

export default function AdminQuiz({ questions, options, slugs }: { questions: Q[]; options: O[]; slugs: string[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [nq, setNq] = useState("");
  const done = (m: string) => { setMsg(m); router.refresh(); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {msg ? <div className="card card-info">{msg}</div> : null}
      <div className="card card-dashed" style={{ fontSize: 13, lineHeight: 1.8 }}>
        كل اختيار ليه نقاط على مجالات بصيغة <b style={{ direction: "ltr", display: "inline-block" }}>slug:رقم</b>. المجالات المنشورة حاليًا: <b style={{ direction: "ltr", display: "inline-block" }}>{slugs.join(", ") || "—"}</b>. أي slug مش منشور بيتتجاهل.
      </div>
      {questions.map((q) => <Question key={q.id + q.text + q.active} q={q} opts={options.filter((o) => o.question_id === q.id).sort((a, b) => a.position - b.position)} onDone={done} />)}
      <div style={{ display: "flex", gap: 6 }}>
        <input style={input} value={nq} onChange={(e) => setNq(e.target.value)} placeholder="سؤال جديد" />
        <button style={{ ...small, background: "var(--orange)" }} disabled={!nq.trim()} onClick={async () => { const { error } = await supabaseBrowser().from("quiz_questions").insert({ text: nq.trim(), position: questions.length + 1, active: false }); if (!error) setNq(""); done(error ? error.message : "اتضاف (مقفول لحد ما تضيفي اختياراته وتفعّليه)"); }}>ضيف</button>
      </div>
    </div>
  );
}
