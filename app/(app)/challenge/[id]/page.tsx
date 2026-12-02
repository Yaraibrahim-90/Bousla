import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import CheckinForm from "@/components/CheckinForm";
import Bidi from "@/components/Bidi";
import { Avatar } from "@/lib/avatars";
import { type Challenge, type Member, syncMyChallenges } from "@/lib/challenges";
import { stageInfo } from "@/lib/catalog";
import { cairoDay, myPaths } from "@/lib/myprogress";
import { supabaseServer } from "@/lib/supabase/server";

const ORD = ["الأول", "التاني", "التالت", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
const RANKBG = ["var(--orange)", "#e8d9bf", "#f5c9a0"];

export default async function Board({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await syncMyChallenges();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: c } = await sb.from("challenges").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const ch = c as Challenge;
  const { data: ms } = await sb.from("challenge_members").select("*").eq("challenge_id", id);
  const members = ((ms ?? []) as Member[]).sort((a, b) => b.score - a.score || b.streak - a.streak);
  const today = cairoDay(new Date());
  const meIdx = members.findIndex((m) => m.user_id === user!.id);
  const me = members[meIdx];
  const maxScore = Math.max(1, ...members.map((m) => Number(m.score)));
  const totalHours = members.reduce((s, m) => s + Number(m.hours), 0);

  let sub = "";
  let action: React.ReactNode = null;
  let feed: { name: string; avatar: string; note: string; day: string }[] = [];
  if (ch.kind === "stage") {
    const info = ch.stage_key ? await stageInfo(ch.stage_key) : null;
    const { paths } = await myPaths();
    const mine = paths.find((p) => p.stageKey === ch.stage_key);
    sub = info ? `${info.fieldTitle} · ${info.name}` : "تحدي مرحلة";
    action = !info ? null : mine && mine.totalDays ? (
      <Link href={mine.href} className="btn">{mine.status === "finished" ? "خلّصت المرحلة" : `كمّل يوم ${mine.nextDay}`}</Link>
    ) : (
      <div className="card card-info" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <b>عشان تقدمك يتحسب، اختار مصادرك ووقتك للمرحلة دي.</b>
        <Link href={mine ? mine.href : `${info.base}/sources`} className="btn">ظبّط مرحلتك</Link>
      </div>
    );
  } else {
    const d0 = ch.start_date, d1 = ch.end_date;
    if (d0 && d1) {
      const total = Math.round((Date.parse(d1) - Date.parse(d0)) / 86400e3) + 1;
      const n = Math.min(total, Math.max(1, Math.round((Date.parse(today) - Date.parse(d0)) / 86400e3) + 1));
      sub = Date.parse(today) < Date.parse(d0) ? `يبدأ ${d0}` : Date.parse(today) > Date.parse(d1) ? "التحدي خلص" : `يوم ${n} من ${total}`;
    } else sub = ch.goal_hours ? `هدف ${ch.goal_hours} ساعة` : "تحدي مفتوح";
    sub += ch.mode === "together" ? " · مع بعض" : " · ضد بعض";
    const { data: cks } = await sb.from("challenge_checkins").select("user_id,day,hours,note,created_at").eq("challenge_id", id).order("created_at", { ascending: false }).limit(30);
    const mineToday = (cks ?? []).find((k) => k.user_id === user!.id && k.day === today) ?? null;
    feed = (cks ?? []).filter((k) => k.note).slice(0, 8).map((k) => { const m = members.find((x) => x.user_id === k.user_id); return { name: m?.name ?? "", avatar: m?.avatar ?? "A1", note: k.note as string, day: k.day as string }; });
    action = <CheckinForm challengeId={id} today={today} mine={mineToday ? { hours: mineToday.hours, note: mineToday.note } : null} />;
  }
  const doneToday = (m: Member) => !!m.last_active_at && cairoDay(new Date(m.last_active_at)) === today;
  const leader = members[0];
  const gap = me && leader && meIdx > 0 ? (ch.kind === "stage" ? `${leader.name} قدامك بـ ${Math.round(Number(leader.score) - Number(me.score))}%` : `${leader.name} قدامك بـ ${Math.round(Number(leader.score) - Number(me.score))} يوم`) : "إنت في المقدمة";

  return (
    <>
      <div className="row"><BackButton href="/profile" /><div style={{ display: "flex", flexDirection: "column" }}><h1 style={{ fontSize: 22 }}><Bidi text={ch.name} /></h1><span className="muted" style={{ fontSize: 13 }}>{sub} · {members.length} مشترك</span></div></div>
      {ch.details ? <div className="card" style={{ fontSize: 14, lineHeight: 1.7 }}>{ch.details}</div> : null}
      {me ? (
        <div className="card" style={{ background: "var(--orange)", boxShadow: "var(--shadow-btn)", display: "flex", flexDirection: "column", gap: 2 }}>
          <b style={{ fontSize: 17 }}>إنت {ORD[meIdx] ?? `رقم ${meIdx + 1}`}</b>
          <span style={{ fontSize: 13 }}>{gap}</span>
        </div>
      ) : null}
      {ch.mode === "together" && ch.kind === "free" ? (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <b>ساعات الشلة</b>
          <div style={{ height: 12, border: "2px solid var(--ink)", borderRadius: 8, background: "var(--line)", overflow: "hidden" }}><div style={{ width: `${ch.goal_hours ? Math.min(100, (totalHours / Number(ch.goal_hours)) * 100) : Math.min(100, totalHours)}%`, height: "100%", background: "var(--teal)" }} /></div>
          <span className="muted" style={{ fontSize: 13 }}>{totalHours} {ch.goal_hours ? `من ${ch.goal_hours} ` : ""}ساعة</span>
        </div>
      ) : null}
      {action}
      <b>الترتيب</b>
      {members.map((m, i) => {
        const isMe = m.user_id === user!.id;
        const pct = ch.kind === "stage" ? Number(m.score) : m.total_days ? Math.min(100, (Number(m.score) / m.total_days) * 100) : (Number(m.score) / maxScore) * 100;
        return (
          <div key={m.user_id} className="card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: isMe ? "var(--selected)" : "#fff", boxShadow: isMe ? "var(--shadow-btn)" : "none" }}>
            <span style={{ width: 30, height: 30, borderRadius: "50%", border: "2px solid var(--ink)", background: RANKBG[i] ?? "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, flexShrink: 0 }}>{i + 1}</span>
            <Avatar k={m.avatar} size={38} />
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><b style={{ fontSize: 16 }}>{isMe ? "إنت" : m.name || "—"}</b><b style={{ color: "var(--teal)", fontSize: 17 }}>{ch.kind === "stage" ? `${Math.round(Number(m.score))}%` : `${m.done_days} يوم`}</b></span>
              <span style={{ height: 10, border: "2px solid var(--ink)", borderRadius: 6, background: "var(--line)", overflow: "hidden", display: "block" }}><span style={{ display: "block", width: `${pct}%`, height: "100%", background: "var(--teal)" }} /></span>
              <span style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span className="muted">{m.streak ? `${m.streak} يوم ورا بعض` : "من غير سلسلة"}{ch.kind === "free" && Number(m.hours) ? ` · ${Number(m.hours)} ساعة` : ""}</span><span style={{ fontWeight: 700, color: doneToday(m) ? "var(--teal)" : "var(--muted)" }}>{doneToday(m) ? "خلّص النهاردة ✓" : "لسه النهاردة"}</span></span>
            </span>
          </div>
        );
      })}
      {feed.length ? (
        <>
          <b>اتعلموا إيه</b>
          <div className="card" style={{ padding: "4px 14px" }}>
            {feed.map((f, i) => <div key={i} style={{ display: "flex", gap: 10, padding: "8px 0", borderTop: i ? "1px solid var(--line)" : "none", fontSize: 13, lineHeight: 1.6 }}><Avatar k={f.avatar} size={30} /><span><b>{f.name}</b> {f.note}</span></div>)}
          </div>
        </>
      ) : null}
      <Link href={`/challenge/${id}/share`} className="card card-dashed" style={{ textAlign: "center", fontWeight: 800 }}>+ ادعي حد</Link>
      <span className="muted" style={{ fontSize: 12 }}>كل واحد بيشوف النسبة والإنجاز بس، مش تفاصيلك.</span>
    </>
  );
}
