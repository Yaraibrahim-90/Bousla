"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { LEVELS, compact, hoursText, thumbOf, type Level } from "@/lib/format";
import Bidi from "@/components/Bidi";

export type Src = { id: string; type: "video" | "playlist" | "website" | "book"; title: string; language: "ar" | "en"; why: string; count: number; minutes: number; level?: Level; can_do?: string; channel?: string; views?: number; likes?: number; firstVideoId?: string; learn: string[] };
const TABS = [["playlist", "بلاي ليست"], ["video", "فيديوهات"], ["website", "مواقع"], ["book", "كتب"]] as const;
const UNIT = { playlist: "فيديو", video: "فيديو", website: "درس", book: "فصل" } as const;
const ICON = { website: "🌐", book: "📖", playlist: "▶", video: "▶" } as const;

export default function SourceShop({ stageKey, detailBase, nextHref, sources, initial }: { stageKey: string; detailBase: string; nextHref: string; sources: Src[]; initial: string[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("playlist");
  const [lang, setLang] = useState<"all" | "ar" | "en">("all");
  const [picked, setPicked] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list = sources.filter((s) => s.type === tab && (lang === "all" || s.language === lang));
  const toggle = (s: Src) => setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p.filter((id) => sources.find((x) => x.id === id)?.type !== s.type), s.id]));

  async function next() {
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const { error } = await sb.from("stage_choices").upsert({ user_id: user.id, stage_key: stageKey, source_ids: picked, updated_at: new Date().toISOString() });
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    router.push(nextHref);
  }

  return (
    <>
      <div className="chips">{TABS.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="chips">{([["all", "الاتنين"], ["ar", "عربي"], ["en", "إنجليزي"]] as const).map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</div>
      {list.length === 0 ? <div className="card card-dashed">لسه مفيش مصادر من النوع ده للمرحلة دي.</div> : null}
      {list.map((s) => {
        const on = picked.includes(s.id);
        const th = thumbOf(s.firstVideoId);
        return (
          <div key={s.id} className={on ? "card card-selected" : "card"} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button type="button" onClick={() => toggle(s)} aria-pressed={on} style={{ all: "unset", cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start" }}>
              {th ? <img src={th} alt="" width={112} height={63} loading="lazy" style={{ borderRadius: 10, border: "2px solid var(--ink)", flexShrink: 0, objectFit: "cover" }} />
                : <span aria-hidden="true" style={{ width: 112, height: 63, borderRadius: 10, border: "2px solid var(--ink)", background: "var(--selected)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>{ICON[s.type]}</span>}
              <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 16, lineHeight: 1.4 }}>{on ? "✓ " : ""}<Bidi text={s.title} /></b>
                <span className="muted" style={{ fontSize: 12.5 }}>{[s.channel, s.language === "ar" ? "عربي" : "إنجليزي", `${s.count} ${UNIT[s.type]}`, hoursText(s.minutes)].filter(Boolean).join(" · ")}</span>
                <span style={{ fontSize: 12.5, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {s.level ? <b style={{ background: "var(--selected)", border: "1.5px solid var(--ink)", borderRadius: 8, padding: "0 8px" }}>{LEVELS[s.level]}</b> : null}
                  {s.views ? <span className="muted">👁 {compact(s.views)}</span> : null}
                  {s.likes ? <span className="muted">👍 {compact(s.likes)}</span> : null}
                </span>
              </span>
            </button>
            {s.learn.length ? <span style={{ fontSize: 13.5, lineHeight: 1.6 }}><b>هتتعلم:</b> {s.learn.join("، ")}…</span> : null}
            {s.can_do ? <span style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--teal)" }}><b>هتقدر:</b> {s.can_do}</span> : null}
            {s.why ? <span className="muted" style={{ fontSize: 13 }}>{s.why}</span> : null}
            <Link href={`${detailBase}/${s.id}`} style={{ fontSize: 14, fontWeight: 800, alignSelf: "flex-start" }}>شوف اللي جواه ‹</Link>
          </div>
        );
      })}
      {err ? <div role="alert" className="card" style={{ borderColor: "#B3261E", color: "#B3261E" }}>{err}</div> : null}
      <div className="spacer" />
      <div className="muted" style={{ fontSize: 14 }}>اخترت: {picked.length ? `${picked.length} مصدر` : "لسه ما اخترتش"}</div>
      <button type="button" className="btn" disabled={busy || picked.length === 0} onClick={next} style={{ opacity: picked.length ? 1 : 0.5, marginBottom: 14 }}>{busy ? "ثانية..." : "تمام، ظبّط المسار"}</button>
    </>
  );
}
