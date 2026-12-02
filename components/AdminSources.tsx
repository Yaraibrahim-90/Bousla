"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { LEVELS, type Level } from "@/lib/format";
import { parseChapters } from "@/lib/youtube";

type Stage = { id: string; name: string };
type Existing = { id: string; stage_key: string; type: string; title: string; language: string; count: number };
type Part = { id: string; title: string; minutes: number; seconds?: number; videoId?: string; embeddable?: boolean; pages?: [number, number]; chapters?: { at: number; title: string }[]; topic: string | null };
type Draft = { kind: "playlist" | "video" | "website" | "book"; url: string; title: string; language: "ar" | "en"; level: Level; why: string; can_do: string; parts: Part[]; channel?: string; views?: number; likes?: number };

const MIN_PER_PAGE = 1.5; // تقدير
const isAr = (t: string) => /[؀-ۿ]/.test(t);
const input = { height: 46, padding: "0 12px", border: "2px solid var(--ink)", borderRadius: 12, fontSize: 15, fontFamily: "inherit", background: "#fff" } as const;
const box = { border: "2px solid var(--ink)", borderRadius: 16, background: "#fff", padding: 14, display: "flex", flexDirection: "column", gap: 10 } as const;

/** فهرس موقع: سطر لكل درس. "العنوان | 15" أو "العنوان - 15". من غير رقم = 15 دقيقة. */
function parseLessons(text: string): Part[] {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const m = /^(.*?)(?:\s*[|–—-]\s*(\d{1,3}))?\s*$/.exec(l.replace(/^\d+[.)]\s*/, ""))!;
    return { id: `l${i + 1}`, title: m[1].trim().slice(0, 200), minutes: m[2] ? +m[2] : 15, topic: null };
  }).filter((p) => p.title);
}

/** فهرس كتاب منسوخ: سطر لكل فصل وفي آخره رقم صفحة البداية (أو "40-60"). النهاية = بداية الفصل اللي بعده. */
function parseBook(text: string, lastPage: number): Part[] | string {
  const rows = text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => /^(.*?)[\s.…·|:–—-]*(\d{1,4})(?:\s*[-–]\s*(\d{1,4}))?\s*$/.exec(l)).filter(Boolean) as RegExpExecArray[];
  if (!rows.length) return "ما لقيتش سطور فيها أرقام صفحات. الشكل: عنوان الفصل ... 40";
  const out: Part[] = [];
  for (let i = 0; i < rows.length; i++) {
    const a = +rows[i][2];
    const b = rows[i][3] ? +rows[i][3] : i + 1 < rows.length ? +rows[i + 1][2] - 1 : lastPage;
    if (!b || b < a) return `الفصل "${rows[i][1]}": مش قادر أحدد صفحة النهاية. اكتبي رقم آخر صفحة في الكتاب.`;
    out.push({ id: `c${i + 1}`, title: rows[i][1].replace(/^\d+[.)]\s*/, "").trim().slice(0, 200) || `فصل ${i + 1}`, pages: [a, b], minutes: Math.max(1, Math.round((b - a + 1) * MIN_PER_PAGE)), topic: null });
  }
  return out;
}

export default function AdminSources({ stages, existing }: { stages: Stage[]; existing: Existing[] }) {
  const router = useRouter();
  const [stage, setStage] = useState(stages[0]?.id ?? "");
  const [type, setType] = useState<"playlist" | "website" | "book">("playlist");
  const [links, setLinks] = useState("");
  const [url, setUrl] = useState(""), [title, setTitle] = useState(""), [toc, setToc] = useState(""), [last, setLast] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);

  const upd = (i: number, patch: Partial<Draft>) => setDrafts((d) => d.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  async function fetchLinks() {
    setBusy(true); setMsg(""); setDrafts([]);
    const urls = links.split(/\s+/).map((x) => x.trim()).filter(Boolean).slice(0, 10);
    const out: Draft[] = []; const errs: string[] = [];
    for (const u of urls) {
      const r = await fetch(`/api/admin/youtube?url=${encodeURIComponent(u)}`);
      const j = await r.json();
      if (!r.ok) { errs.push(`${u.slice(0, 40)}…: ${j.error}`); continue; }
      out.push({ kind: j.kind, url: u, title: j.title, language: isAr(j.title) ? "ar" : "en", level: "beginner", why: "", can_do: "", parts: j.parts, channel: j.channel, views: j.views, likes: j.likes });
    }
    setDrafts(out); setBusy(false);
    setMsg(errs.length ? "مشاكل: " + errs.join(" | ") : `اتجابوا ${out.length}.`);
  }

  function readManual() {
    setMsg("");
    let parts: Part[] | string;
    if (type === "book") parts = parseBook(toc, +last || 0); else parts = parseLessons(toc);
    if (typeof parts === "string") { setMsg(parts); return; }
    if (!parts.length || !title.trim() || !/^https?:\/\//i.test(url.trim())) { setMsg("لازم عنوان ورابط (https) وأجزاء."); return; }
    setDrafts([{ kind: type as "website" | "book", url: url.trim(), title: title.trim(), language: isAr(title) ? "ar" : "en", level: "beginner", why: "", can_do: "", parts }]);
  }

  async function saveAll() {
    setBusy(true); setMsg("");
    const rows = drafts.map((d) => ({ stage_key: stage, type: d.kind, title: d.title.trim().slice(0, 200), url: d.url, language: d.language, why: d.why.trim().slice(0, 400), parts: d.parts, verified: d.kind === "playlist" || d.kind === "video", meta: { level: d.level, can_do: d.can_do.trim().slice(0, 300), channel: d.channel, views: d.views, likes: d.likes } }));
    const { error } = await supabaseBrowser().from("sources").insert(rows);
    setBusy(false);
    if (error) { setMsg("ماتحفظش: " + error.message + " (لو بيقول meta، شغّلي 005_source_meta.sql)"); return; }
    setMsg(`اتحفظ ${rows.length} ✓`); setDrafts([]); setLinks(""); setUrl(""); setTitle(""); setToc(""); setLast("");
    router.refresh();
  }

  async function del(id: string) {
    if (!confirm("تمسحي المصدر ده؟")) return;
    await supabaseBrowser().from("sources").delete().eq("id", id);
    router.refresh();
  }

  return (
    <>
      <div style={box}>
        <label className="field">المرحلة
          <select value={stage} onChange={(e) => setStage(e.target.value)} style={input}>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </label>
        <div className="chips">{([["playlist", "يوتيوب (بلاي ليست أو فيديو)"], ["website", "موقع"], ["book", "كتاب"]] as const).map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={type === k} onClick={() => { setType(k); setDrafts([]); setMsg(""); }}>{l}</button>)}</div>
        {type === "playlist" ? (
          <>
            <label className="field">الزقي رابط أو أكتر (كل رابط في سطر)
              <textarea dir="ltr" value={links} onChange={(e) => setLinks(e.target.value)} rows={4} placeholder="https://www.youtube.com/playlist?list=..." style={{ ...input, height: "auto", padding: 12, textAlign: "left" }} />
            </label>
            <button type="button" className="btn" disabled={busy || !links.trim()} onClick={fetchLinks}>{busy ? "بجيب من يوتيوب..." : "هات التفاصيل"}</button>
          </>
        ) : (
          <>
            <label className="field">العنوان<input value={title} onChange={(e) => setTitle(e.target.value)} style={input} /></label>
            <label className="field">الرابط<input dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." style={{ ...input, textAlign: "left" }} /></label>
            <label className="field">{type === "book" ? "الزقي الفهرس زي ما هو (فصل ... رقم الصفحة)" : "الزقي قايمة الدروس (سطر لكل درس، والدقايق اختيارية: العنوان | 15)"}
              <textarea value={toc} onChange={(e) => setToc(e.target.value)} rows={7} style={{ ...input, height: "auto", padding: 12, lineHeight: 1.6 }} />
            </label>
            {type === "book" ? <label className="field">رقم آخر صفحة في الكتاب<input inputMode="numeric" value={last} onChange={(e) => setLast(e.target.value.replace(/\D/g, ""))} style={input} /></label> : null}
            <button type="button" className="btn btn-ghost" onClick={readManual}>اقرا الأجزاء</button>
          </>
        )}
        {drafts.map((d, i) => (
          <div key={i} style={{ ...box, background: "var(--bg)" }}>
            <label className="field">العنوان<input value={d.title} onChange={(e) => upd(i, { title: e.target.value })} style={input} /></label>
            <div className="muted" style={{ fontSize: 13 }}>{d.parts.length} جزء · حوالي {Math.round(d.parts.reduce((s, p) => s + p.minutes, 0) / 6) / 10} ساعة{d.channel ? ` · ${d.channel}` : ""}</div>
            <div className="chips">{(["ar", "en"] as const).map((l) => <button key={l} type="button" className="chip" aria-pressed={d.language === l} onClick={() => upd(i, { language: l })}>{l === "ar" ? "عربي" : "إنجليزي"}</button>)}</div>
            <div className="chips">{(Object.keys(LEVELS) as Level[]).map((l) => <button key={l} type="button" className="chip" aria-pressed={d.level === l} onClick={() => upd(i, { level: l })}>{LEVELS[l]}</button>)}</div>
            <label className="field">هتقدر تعمل إيه بعده؟ (اختياري)<input value={d.can_do} maxLength={300} onChange={(e) => upd(i, { can_do: e.target.value })} style={input} /></label>
            <label className="field">ليه المصدر ده؟ (اختياري)<input value={d.why} maxLength={400} onChange={(e) => upd(i, { why: e.target.value })} style={input} /></label>
            {d.kind === "video" && d.parts.length === 1 ? (
              <label className="field">فصول الفيديو {d.parts[0].chapters ? `(اتقرا ${d.parts[0].chapters.length} فصل ✓)` : "(مفيش فصول متقرية)"}
                <textarea dir="ltr" rows={4} placeholder={"0:00 Intro\n3:20 Formulas\n12:45 Pivot"} style={{ ...input, height: "auto", padding: 12, textAlign: "left" }}
                  onChange={(e) => { const ch = parseChapters(e.target.value); upd(i, { parts: d.parts.map((p, k) => (k === 0 ? { ...p, chapters: ch } : p)) }); }} />
                <span className="muted" style={{ fontSize: 12 }}>لو الوصف في يوتيوب فيه توقيتات الزقيها هنا. لازم تبدأ من 0:00 وتكون 3 على الأقل.</span>
              </label>
            ) : null}
            <details><summary style={{ cursor: "pointer", fontSize: 13 }}>الأجزاء ({d.parts.length})</summary>
              <div style={{ maxHeight: 180, overflow: "auto", fontSize: 13, lineHeight: 1.7 }}>{d.parts.map((p, k) => <div key={p.id + k}>{k + 1}. {p.title} · {p.minutes} د{p.pages ? ` · ص${p.pages[0]}-${p.pages[1]}` : ""}</div>)}</div>
            </details>
          </div>
        ))}
        {drafts.length ? <button type="button" className="btn" disabled={busy} onClick={saveAll}>{busy ? "ثانية..." : `حفظ الكل (${drafts.length})`}</button> : null}
        {msg ? <div role="status" className="card card-info" style={{ padding: 10 }}>{msg}</div> : null}
      </div>
      <h2 style={{ fontSize: 18 }}>اللي اتضاف ({existing.length})</h2>
      {existing.map((e) => (
        <div key={e.id} className="card row" style={{ padding: 10, fontSize: 14, justifyContent: "space-between" }}>
          <span><b>{e.title}</b><br /><span className="muted">{e.stage_key} · {e.type} · {e.language === "ar" ? "عربي" : "إنجليزي"} · {e.count} جزء</span></span>
          <button type="button" className="chip" aria-pressed="false" onClick={() => del(e.id)}>مسح</button>
        </div>
      ))}
    </>
  );
}
