"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import Bidi from "@/components/Bidi";

type Row = { key: string; kind: "فيديو" | "موقع" | "كتاب"; title: string; detail: string; minutes: number; sourceTitle: string; link?: string; video?: { id: string; start?: number; end?: number; embeddable: boolean } };
const COLOR = { "فيديو": "var(--orange)", "موقع": "#a9d6cc", "كتاب": "#f2c98a" } as const;

function Player({ v }: { v: NonNullable<Row["video"]> }) {
  const q = new URLSearchParams({ rel: "0", modestbranding: "1", playsinline: "1" });
  if (v.start) q.set("start", String(v.start));
  if (v.end) q.set("end", String(v.end));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ position: "relative", paddingTop: "56.25%", borderRadius: 14, overflow: "hidden", border: "2px solid var(--ink)", background: "#000" }}>
        <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?${q}`} title="الفيديو" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
      </div>
      <a href={`https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}` : ""}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontWeight: 700 }}>الفيديو مش بيشتغل؟ افتحه على يوتيوب ↗</a>
    </div>
  );
}

// التقدّم بيتحفظ في Supabase (جدول progress). الدايرة المرقّمة = علامة الإنجاز. الكارت = فتح المهمة.
export default function DayChecklist({ keyPrefix, rows, tuneHref }: { keyPrefix: string; rows: Row[]; tuneHref: string }) {
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const keys = rows.map((r) => `${keyPrefix}:${r.key}`);

  useEffect(() => {
    if (!keys.length) return;
    supabaseBrowser().from("progress").select("item_key").in("item_key", keys).then(({ data }) => setDone((data ?? []).map((d) => d.item_key)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyPrefix]);

  async function set(targets: string[], value: boolean) {
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    setErr("");
    const prev = done;
    setDone(value ? [...new Set([...done, ...targets])] : done.filter((x) => !targets.includes(x)));
    const { error } = value
      ? await sb.from("progress").upsert(targets.map((k) => ({ user_id: user.id, item_key: k })))
      : await sb.from("progress").delete().eq("user_id", user.id).in("item_key", targets);
    if (error) { setErr("ماتحفظش. جرّب تاني."); setDone(prev); return; }
    fetch("/api/sync", { method: "POST" }).catch(() => {});
  }

  const all = keys.length > 0 && keys.every((k) => done.includes(k));
  return (
    <>
      {rows.map((r, i) => {
        const k = keys[i], d = done.includes(k), isOpen = open === r.key;
        const playable = r.kind === "فيديو" && r.video?.embeddable;
        return (
          <div key={r.key} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="task" style={{ opacity: d ? 0.6 : 1 }}>
              <button type="button" onClick={() => set([k], !d)} aria-pressed={d} aria-label={d ? "ألغي الإنجاز" : "علّم إنك خلّصت"} className="n" style={{ background: d ? "var(--teal)" : COLOR[r.kind], color: d ? "#fff" : "inherit", cursor: "pointer", border: "2px solid var(--ink)", font: "inherit", fontWeight: 800 }}>{d ? "✓" : i + 1}</button>
              <button type="button" onClick={() => (playable ? setOpen(isOpen ? null : r.key) : r.link ? window.open(r.link, "_blank", "noopener,noreferrer") : null)} style={{ all: "unset", cursor: "pointer", flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ display: "flex", justifyContent: "space-between" }}><span className="k">{r.kind}</span><span className="m">{r.minutes} دقيقة</span></span>
                <span className="tt"><Bidi text={r.title} /></span>
                <span className="d">{r.detail}{playable ? (isOpen ? " · اقفل" : " · اضغط للتشغيل") : " · اضغط للفتح ↗"}</span>
              </button>
            </div>
            {isOpen && r.video ? <Player v={r.video} /> : null}
          </div>
        );
      })}
      {err ? <div role="alert" className="card" style={{ borderColor: "#B3261E", color: "#B3261E" }}>{err}</div> : null}
      {all ? <div className="card card-info">خلّصت يومك 👏</div> : null}
      <div className="spacer" />
      <button type="button" className="btn" onClick={() => set(keys, true)} disabled={all}>{all ? "اتخلّص ✓" : "خلّصت اليوم"}</button>
      <Link href={tuneHref} className="link-btn" style={{ marginBottom: 14 }}>مش قادر النهاردة؟ عدّل الخطة</Link>
    </>
  );
}
