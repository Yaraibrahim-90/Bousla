"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { CourseRow, FieldRow, StageRow } from "@/lib/catalog";

const input = { height: 44, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 12, fontSize: 15, fontFamily: "inherit", background: "#fff", width: "100%", boxSizing: "border-box" } as const;
const box = { border: "2px solid var(--ink)", borderRadius: 16, background: "#fff", padding: 14, display: "flex", flexDirection: "column", gap: 10 } as const;
const small = { height: 36, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 10, background: "#fff", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" } as const;
const rid = () => Math.random().toString(36).slice(2, 10);

/** سطر لكل مرحلة: "الاسم | ليه | هتقدر إيه" (الاتنين الأخيرين اختياريين) */
function parseStages(t: string) {
  return t.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [n, w, c] = l.replace(/^\d+[.)]\s*/, "").split("|").map((x) => x.trim()); return { name: (n ?? "").slice(0, 120), why: (w ?? "").slice(0, 400), can_do: (c ?? "").slice(0, 400) }; }).filter((s) => s.name);
}

function StageEditor({ st, courses, first, last, onSwap, onDone }: { st: StageRow; courses: CourseRow[]; first: boolean; last: boolean; onSwap: (dir: -1 | 1) => void; onDone: (m: string) => void }) {
  const [v, setV] = useState({ name: st.name, why: st.why, can_do: st.can_do });
  const dirty = v.name !== st.name || v.why !== st.why || v.can_do !== st.can_do;
  return (
    <div style={{ ...box, padding: 10, gap: 6, background: "var(--bg)" }}>
      <input style={input} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="اسم المرحلة" />
      <input style={input} value={v.why} onChange={(e) => setV({ ...v, why: e.target.value })} placeholder="ليه المرحلة دي؟" />
      <input style={input} value={v.can_do} onChange={(e) => setV({ ...v, can_do: e.target.value })} placeholder="هتقدر تعمل إيه بعدها؟" />
      <label style={{ fontSize: 13, fontWeight: 700 }}>الكورس (مصادر المرحلة)
        <select style={{ ...input, marginTop: 4 }} value={st.course_id ?? ""} onChange={async (e) => { const { error } = await supabaseBrowser().from("stages").update({ course_id: e.target.value || null }).eq("id", st.id); onDone(error ? error.message : "اتغيّر الكورس"); }}>
          <option value="">— من غير كورس —</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button style={small} disabled={first} onClick={() => onSwap(-1)}>↑</button>
        <button style={small} disabled={last} onClick={() => onSwap(1)}>↓</button>
        {dirty ? <button style={{ ...small, background: "var(--orange)" }} onClick={async () => { const { error } = await supabaseBrowser().from("stages").update(v).eq("id", st.id); onDone(error ? error.message : "اتحفظت"); }}>احفظ</button> : null}
        <button style={{ ...small, color: "#b00020" }} onClick={async () => { if (!confirm("مسح المرحلة؟ المصادر المربوطة بيها هتفضل في القاعدة بس مش هتظهر.")) return; const { error } = await supabaseBrowser().from("stages").delete().eq("id", st.id); onDone(error ? error.message : "اتمسحت"); }}>مسح</button>
      </div>
    </div>
  );
}

function FieldCard({ f, stages, courses, onDone }: { f: FieldRow; stages: StageRow[]; courses: CourseRow[]; onDone: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ title: f.title, blurb: f.blurb });
  const [bulk, setBulk] = useState("");
  const sb = supabaseBrowser();
  const parsed = parseStages(bulk);
  const swap = async (i: number, dir: -1 | 1) => {
    const a = stages[i], b = stages[i + dir];
    if (!a || !b) return;
    const r1 = await sb.from("stages").update({ position: b.position }).eq("id", a.id);
    const r2 = await sb.from("stages").update({ position: a.position }).eq("id", b.id);
    onDone(r1.error?.message || r2.error?.message || "اتبدّلت");
  };
  const add = async () => {
    const base = stages.reduce((m, s) => Math.max(m, s.position), 0);
    const rows = parsed.map((s, i) => ({ key: `${f.slug.slice(0, 12)}-${rid()}`, field_id: f.id, position: base + i + 1, ...s }));
    const { error } = await sb.from("stages").insert(rows);
    if (!error) setBulk("");
    onDone(error ? error.message : `اتضافت ${rows.length} مرحلة`);
  };
  return (
    <div style={box}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <b style={{ fontSize: 17 }}>{f.title} <span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>· {f.section === "tech" ? "تقني" : "لغات"} · {stages.length} مرحلة</span></b>
        <button style={small} onClick={() => setOpen(!open)}>{open ? "اقفل" : "افتح"}</button>
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}>
        <input type="checkbox" checked={f.published} onChange={async (e) => { const { error } = await sb.from("fields").update({ published: e.target.checked }).eq("id", f.id); onDone(error ? error.message : e.target.checked ? "ظهر للطلاب" : "اتخبّى"); }} />
        ظاهر للطلاب
      </label>
      {open ? (
        <>
          <input style={input} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder="اسم المجال" />
          <input style={input} value={v.blurb} onChange={(e) => setV({ ...v, blurb: e.target.value })} placeholder="سطر عن المجال" />
          {v.title !== f.title || v.blurb !== f.blurb ? <button style={{ ...small, background: "var(--orange)" }} onClick={async () => { const { error } = await sb.from("fields").update(v).eq("id", f.id); onDone(error ? error.message : "اتحفظ"); }}>احفظ بيانات المجال</button> : null}
          <b>المراحل (بالترتيب)</b>
          {stages.map((s, i) => <StageEditor key={s.id + s.name + s.position + s.course_id} st={s} courses={courses.filter((c) => c.section === f.section)} first={i === 0} last={i === stages.length - 1} onSwap={(d) => swap(i, d)} onDone={onDone} />)}
          <b>ضيفي مراحل (سطر لكل مرحلة)</b>
          <textarea style={{ ...input, height: 120, padding: 10 }} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"أساسيات Excel | عشان تشتغلي على الجداول | تعملي تقرير بسيط\nSQL | عشان تسحبي بيانات"} />
          {parsed.length ? <button style={{ ...small, background: "var(--orange)" }} onClick={add}>ضيف {parsed.length} مرحلة</button> : null}
          <button style={{ ...small, color: "#b00020" }} onClick={async () => { if (!confirm("مسح المجال بكل مراحله؟")) return; const { error } = await sb.from("fields").delete().eq("id", f.id); onDone(error ? error.message : "اتمسح"); }}>مسح المجال</button>
        </>
      ) : null}
    </div>
  );
}

function CourseRowEditor({ c, onDone }: { c: CourseRow; onDone: (m: string) => void }) {
  const [t, setT] = useState(c.title);
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input style={{ ...input, flex: 1 }} value={t} onChange={(e) => setT(e.target.value)} />
      {t.trim() && t !== c.title ? <button style={{ ...small, background: "var(--orange)" }} onClick={async () => { const { error } = await supabaseBrowser().from("courses").update({ title: t.trim() }).eq("id", c.id); onDone(error ? error.message : "اتحفظ"); }}>احفظ</button> : null}
      <button style={small} onClick={async () => { const { error } = await supabaseBrowser().from("courses").update({ published: !c.published }).eq("id", c.id); onDone(error ? error.message : c.published ? "اتخبّى" : "ظهر"); }}>{c.published ? "ظاهر" : "مخفي"}</button>
    </div>
  );
}

export default function AdminFields({ fields, stages, courses }: { fields: FieldRow[]; stages: StageRow[]; courses: CourseRow[] }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [n, setN] = useState({ section: "tech" as "tech" | "languages", slug: "", title: "", blurb: "" });
  const done = (m: string) => { setMsg(m); router.refresh(); };
  const slugOk = /^[a-z0-9-]{2,40}$/.test(n.slug);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {msg ? <div className="card card-info">{msg}</div> : null}
      <div style={box}>
        <b>مجال جديد</b>
        <div style={{ display: "flex", gap: 8 }}>
          {(["tech", "languages"] as const).map((s) => <button key={s} style={{ ...small, flex: 1, background: n.section === s ? "var(--orange)" : "#fff" }} onClick={() => setN({ ...n, section: s })}>{s === "tech" ? "تقني" : "لغات"}</button>)}
        </div>
        <input style={input} value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} placeholder="اسم المجال (مثلاً: تصميم UI)" />
        <input style={{ ...input, direction: "ltr" }} value={n.slug} onChange={(e) => setN({ ...n, slug: e.target.value.toLowerCase() })} placeholder="slug بالإنجليزي: ui-design" />
        <input style={input} value={n.blurb} onChange={(e) => setN({ ...n, blurb: e.target.value })} placeholder="سطر عن المجال" />
        <button style={{ ...small, background: "var(--orange)" }} disabled={!n.title.trim() || !slugOk} onClick={async () => {
          const pos = fields.filter((f) => f.section === n.section).reduce((m, f) => Math.max(m, f.position), 0) + 1;
          const { error } = await supabaseBrowser().from("fields").insert({ section: n.section, slug: n.slug, title: n.title.trim(), blurb: n.blurb.trim(), published: false, position: pos });
          if (!error) setN({ ...n, slug: "", title: "", blurb: "" });
          done(error ? error.message : "اتضاف (مخفي لحد ما تفعّليه)");
        }}>ضيف المجال</button>
      </div>
      <div style={box}>
        <b>الكورسات ({courses.length})</b>
        <span className="muted" style={{ fontSize: 12 }}>الكورس بيتشارك: اربطي أكتر من مرحلة بنفس الكورس من داخل المرحلة.</span>
        {courses.map((c) => <CourseRowEditor key={c.id + c.title + c.published} c={c} onDone={done} />)}
      </div>
      {fields.map((f) => <FieldCard key={f.id} f={f} courses={courses} stages={stages.filter((s) => s.field_id === f.id).sort((a, b) => a.position - b.position)} onDone={done} />)}
    </div>
  );
}
