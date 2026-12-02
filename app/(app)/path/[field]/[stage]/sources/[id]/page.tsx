import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import SelectSource from "@/components/SelectSource";
import { getStage } from "@/lib/catalog";
import { LEVELS, compact, hoursText, thumbOf } from "@/lib/format";
import { fmtTime } from "@/lib/pacing";
import { supabaseServer } from "@/lib/supabase/server";

type P = { id: string; title: string; minutes: number; seconds?: number; videoId?: string; pages?: [number, number]; chapters?: { at: number; title: string }[] };
const HEAD = { playlist: "جوه البلاي ليست", video: "جوه الفيديو", website: "جوه الموقع", book: "جوه الكتاب" } as const;
const NOTE = {
  playlist: "كل فيديو بيتحول لجزء في خطتك. الفيديو الطويل بيتقسّم على أيام بتوقيتات.",
  video: "الفيديو ده بيتقسّم على أيام بتوقيتات (على الفصول لو موجودة).",
  website: "كل درس بيظهر في يوم من أيام خطتك، وبتفتحه من الموقع نفسه.",
  book: "الفصول والصفحات بتتقرأ من فهرس الكتاب. الكتاب نفسه بتفتحه من موقعه أو ملفك، وإحنا بنحفظ الفصول والصفحات بس.",
} as const;

export default async function Inside({ params }: { params: Promise<{ field: string; stage: string; id: string }> }) {
  const { field, stage, id } = await params;
  const st = await getStage(field, Number(stage));
  if (!st || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = await supabaseServer();
  const { data: s } = await sb.from("sources").select("*").eq("id", id).eq("course_id", st.course_id ?? "00000000-0000-0000-0000-000000000000").maybeSingle();
  if (!s) notFound();
  const parts = (Array.isArray(s.parts) ? s.parts : []) as P[];
  const m = (s.meta ?? {}) as { level?: keyof typeof LEVELS; can_do?: string; channel?: string; views?: number; likes?: number };
  const total = parts.reduce((t, p) => t + p.minutes, 0);
  const th = thumbOf(parts[0]?.videoId);
  const back = `/path/${field}/${stage}/sources`;
  return (
    <>
      <BackButton href={back} />
      <h1 style={{ fontSize: 22 }}>{HEAD[s.type as keyof typeof HEAD]}</h1>
      {th ? <img src={th} alt="" width={320} height={180} style={{ width: "100%", height: "auto", borderRadius: 14, border: "2px solid var(--ink)" }} /> : null}
      <div>
        <b style={{ fontSize: 18 }}>{s.title}</b>
        <div className="muted" style={{ fontSize: 13 }}>{[m.channel, s.language === "ar" ? "عربي" : "إنجليزي", m.level ? LEVELS[m.level] : null, `${parts.length} جزء`, hoursText(total), m.views ? `👁 ${compact(m.views)}` : null, m.likes ? `👍 ${compact(m.likes)}` : null].filter(Boolean).join(" · ")}</div>
      </div>
      {m.can_do ? <div className="card card-info"><b>هتقدر:</b> {m.can_do}</div> : null}
      <div className="card card-info" style={{ fontSize: 14 }}>{NOTE[s.type as keyof typeof NOTE]}</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {s.type === "video" && parts.length === 1 && !parts[0].chapters ? <div className="card card-dashed" style={{ fontSize: 14 }}>الفيديو ده من غير فصول، فقسّمناه أجزاء بوقت ثابت (15 دقيقة) عشان تعرف إيه اللي جواه.</div> : null}
        {(s.type === "video" && parts.length === 1 && parts[0].chapters ? parts[0].chapters.map((c, i, arr) => ({ id: `ch${i}`, title: c.title, minutes: Math.max(1, Math.round(((arr[i + 1]?.at ?? parts[0].seconds ?? c.at) - c.at) / 60)), seconds: (arr[i + 1]?.at ?? parts[0].seconds ?? c.at) - c.at, at: c.at } as P & { at: number })) : s.type === "video" && parts.length === 1 && parts[0].seconds ? Array.from({ length: Math.ceil(parts[0].seconds / 900) }, (_, i) => { const at = i * 900; const end = Math.min(parts[0].seconds as number, at + 900); return { id: `b${i}`, title: `الجزء ${i + 1}`, minutes: Math.max(1, Math.round((end - at) / 60)), seconds: end - at, at } as P & { at: number }; }) : parts).slice(0, 60).map((p, i) => (
          <div key={p.id + i} className="row" style={{ justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid var(--line)", gap: 10 }}>
            <span style={{ display: "flex", gap: 10 }}><b style={{ minWidth: 22 }}>{i + 1}</b><span>{p.title}</span></span>
            <span className="muted" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{"at" in p ? `${fmtTime((p as { at: number }).at)} · ${p.minutes} د` : p.pages ? `ص ${p.pages[0]}–${p.pages[1]}` : p.seconds ? fmtTime(p.seconds) : `${p.minutes} د`}</span>
          </div>
        ))}
        {parts.length > 60 ? <div className="muted" style={{ padding: 8 }}>و{parts.length - 60} كمان</div> : null}
      </div>
      <div className="spacer" />
      <SelectSource stageKey={st.id} sourceId={s.id} type={s.type} backHref={back} />
    </>
  );
}
