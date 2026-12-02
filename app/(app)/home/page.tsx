import Link from "next/link";
import Bidi from "@/components/Bidi";
import { Check, Clock, Crown, Flame, Users } from "@/components/icons";
import { Avatar } from "@/lib/avatars";
import { myChallenges, syncMyChallenges } from "@/lib/challenges";
import { cairoDay, myPaths, streak } from "@/lib/myprogress";
import { supabaseServer } from "@/lib/supabase/server";

const DAYS = ["س", "ح", "ن", "ث", "ر", "خ", "ج"];
const tile = (bg: string) => ({ flex: 1, background: bg, border: "2px solid var(--ink)", borderRadius: 16, padding: "10px 6px", display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 2 });

export default async function Home() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: prof } = await sb.from("profiles").select("name,avatar").eq("id", user!.id).single();
  await syncMyChallenges();
  const [{ paths, progress, studiedMinutes }, chs, { data: tasters }, { data: lastQuiz }] = await Promise.all([
    myPaths(), myChallenges(),
    sb.from("tasters").select("field_slug,started_at").eq("user_id", user!.id).is("verdict", null).order("started_at", { ascending: false }),
    sb.from("discovery_results").select("id").eq("user_id", user!.id).limit(1).maybeSingle(),
  ]);
  const taster = (tasters ?? [])[0];
  let tasterTitle = "";
  if (taster) { const { data: f } = await sb.from("fields").select("title").eq("slug", taster.field_slug).maybeSingle(); tasterTitle = f?.title ?? ""; }
  const name = prof?.name || "صديقي";
  const cur = paths[0];
  const st = streak(progress.map((p) => p.done_at));
  const hours = Math.round((studiedMinutes / 60) * 10) / 10;
  const ch = chs[0];

  const today = cairoDay(new Date());
  const dow = new Date(today + "T00:00:00Z").getUTCDay(); // 0=أحد
  const sinceSat = (dow + 1) % 7;
  const active = new Set(progress.map((p) => cairoDay(new Date(p.done_at))));
  const week = DAYS.map((d, i) => {
    const day = cairoDay(new Date(Date.parse(today + "T00:00:00Z") + (i - sinceSat) * 86400e3));
    return { d, state: active.has(day) ? "done" : day < today ? "missed" : day === today ? "today" : "future" } as const;
  });
  const weekDone = week.filter((w) => w.state === "done").length;
  const missed = week.filter((w) => w.state === "missed").length;
  const tasterDays = taster ? Math.max(0, Math.round((Date.parse(today + "T00:00:00Z") - Date.parse(cairoDay(new Date(taster.started_at)) + "T00:00:00Z")) / 86400e3)) : 0;
  const tasterDue = !!taster && tasterDays >= 3;
  const showCheck = !!cur && cur.status === "going" && (dow === 5 || missed >= 2);

  return (
    <>
      <div className="row">
        <Link href="/profile/avatar" aria-label="غيّر شخصيتك"><Avatar k={prof?.avatar ?? "A1"} size={56} /></Link>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 24, fontWeight: 800 }}>أهلاً يا {name}</span>
          <span className="muted" style={{ fontSize: 14, display: "flex", alignItems: "center", gap: 4 }}>
            {st > 0 ? <><span style={{ color: "var(--orange)" }}><Flame size={16} /></span>{st} {st === 1 ? "يوم" : "أيام"} ورا بعض</> : cur ? "يلا نكمّل" : "لسه بنبدأ. خلّينا نحدد هتتعلم إيه."}
          </span>
        </div>
      </div>

      <div className="row" style={{ alignItems: "stretch" }}>
        <div style={tile("#ffe2b8")}><Flame /><b style={{ fontSize: 22 }}>{st}</b><span className="muted" style={{ fontSize: 12 }}>يوم ورا بعض</span></div>
        <div style={tile("#d6ede7")}><Clock /><b style={{ fontSize: 22 }}>{hours}</b><span className="muted" style={{ fontSize: 12 }}>ساعة مذاكرة</span></div>
        <div style={tile("#f9dcd3")}><Crown /><b style={{ fontSize: 22 }}>{ch ? `#${ch.rank}` : "—"}</b><span className="muted" style={{ fontSize: 12 }}>ترتيبك في التحدي</span></div>
      </div>

      {taster ? (
        <Link href={tasterDue ? `/tech/verdict/${taster.field_slug}` : cur?.href ?? `/path/${taster.field_slug}`} className="card" style={{ background: "#d6ede7", borderRadius: 18, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <b style={{ fontSize: 15 }}>{tasterDue ? `خلّصت تجربة ${tasterTitle}؟` : `تجربة ${tasterTitle}`}</b>
            <span style={{ fontSize: 12 }}>{tasterDue ? "قولنا: حبيته ولا لأ؟" : `يوم ${Math.min(tasterDays + 1, 3)} من 3`}</span>
          </span>
          <b style={{ fontSize: 20 }}>‹</b>
        </Link>
      ) : null}

      {cur ? (
        <Link href={cur.href} className="card" style={{ background: "var(--orange)", boxShadow: "0 5px 0 var(--ink)", borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>كمّل من حيث وقفت</span>
          <span style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.35 }}><Bidi text={cur.stageName} /></span>
          <span style={{ fontSize: 14 }}><Bidi text={cur.fieldTitle} />{cur.totalDays ? ` · ${cur.doneDays} من ${cur.totalDays} يوم` : " · لسه هتظبّط الخطة"}</span>
          {cur.totalDays ? <span style={{ height: 8, borderRadius: 4, background: "rgba(43,27,14,.2)", overflow: "hidden", display: "block" }}><span style={{ display: "block", height: "100%", width: `${Math.round((cur.doneDays / cur.totalDays) * 100)}%`, background: "var(--ink)" }} /></span> : null}
          <span style={{ alignSelf: "flex-start", marginTop: 4, background: "var(--ink)", color: "var(--bg)", borderRadius: 12, padding: "8px 18px", fontSize: 16, fontWeight: 800 }}>{cur.status === "going" ? `كمّل يوم ${cur.nextDay}` : cur.status === "finished" ? "خلّصت المرحلة" : "كمّل"}</span>
        </Link>
      ) : taster ? null : (
        <div className="card" style={{ background: "var(--orange)", boxShadow: "0 5px 0 var(--ink)", borderRadius: 22, padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>الخطوة الأولى</span>
          <span style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.35 }}>عارف عايز تتعلم إيه؟</span>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href="/tech" style={{ flex: 1, height: 48, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--ink)", color: "var(--bg)", borderRadius: 12, fontSize: 15, fontWeight: 800 }}>أيوه، هختار</Link>
            <Link href={lastQuiz ? "/tech/results" : "/tech/questions"} style={{ flex: 1, height: 48, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", border: "2px solid var(--ink)", borderRadius: 12, fontSize: 15, fontWeight: 800 }}>{lastQuiz ? "ترشيحاتي" : "لأ، ساعدوني"}</Link>
          </div>
        </div>
      )}

      {showCheck && cur ? (
        <Link href={`/path/${cur.fieldSlug}/${cur.stageNo}/adjust`} className="card" style={{ borderRadius: 18, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, background: "#f9dcd3" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 15 }}>أسبوعك كان عامل إزاي؟</b><span style={{ fontSize: 12 }}>لو تعبان أو مشغول، عدّل الخطة ومفيش حاجة بتضيع</span></span>
          <b style={{ fontSize: 20 }}>‹</b>
        </Link>
      ) : null}

      <div className="card" style={{ borderRadius: 18, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="row" style={{ justifyContent: "space-between" }}><b style={{ fontSize: 15 }}>أسبوعك</b><b style={{ fontSize: 13, color: "var(--teal)" }}>{weekDone} أيام من 7</b></div>
        <div style={{ display: "flex", gap: 4 }}>
          {week.map((w, i) => (
            <span key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <span className="muted" style={{ fontSize: 12 }}>{w.d}</span>
              <span style={{ width: 30, height: 30, borderRadius: "50%", border: w.state === "today" ? "3px solid var(--ink)" : "2px solid var(--ink)", boxSizing: "border-box", background: w.state === "done" ? "var(--teal)" : w.state === "missed" ? "var(--line)" : "#fff", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{w.state === "done" ? <Check size={16} /> : null}</span>
            </span>
          ))}
        </div>
      </div>

      {ch ? (
        <Link href={`/challenge/${ch.id}`} className="card" style={{ background: "#a9d6cc", borderRadius: 18, display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
          <Users size={26} />
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 15 }}>{ch.name}</b><span style={{ fontSize: 12 }}>إنت #{ch.rank} من {ch.count} · {ch.doneToday ? "خلّصت النهاردة" : "لسه النهاردة"}</span></span>
          <b style={{ fontSize: 20 }}>‹</b>
        </Link>
      ) : (
        <Link href="/challenge/new" className="card card-dashed" style={{ borderRadius: 18, display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
          <Users size={26} /><span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 15 }}>اتحدى صحابك</b><span className="muted" style={{ fontSize: 12 }}>ابعت لينك وشوفوا مين يخلّص أكتر</span></span><b style={{ fontSize: 20 }}>‹</b>
        </Link>
      )}

      <div className="row" style={{ alignItems: "stretch" }}>
        <Link href="/languages" className="card" style={{ flex: 1, borderRadius: 18, padding: 14, background: "#f9dcd3" }}><div style={{ fontSize: 17, fontWeight: 800 }}>تعلّم لغة</div><div className="muted" style={{ fontSize: 13 }}>كورس وكتاب وخطة</div></Link>
        <Link href="/discovery" className="card" style={{ flex: 1, borderRadius: 18, padding: 14, background: "#d6ede7" }}><div style={{ fontSize: 17, fontWeight: 800 }}>اكتشف</div><div className="muted" style={{ fontSize: 13 }}>موضوع يومي من غير ضغط</div></Link>
      </div>
    </>
  );
}
