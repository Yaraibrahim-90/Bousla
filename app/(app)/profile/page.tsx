import Link from "next/link";
import Bidi from "@/components/Bidi";
import ProfileForm from "@/components/ProfileForm";
import SignOut from "@/components/SignOut";
import { Check, Clock, Flame } from "@/components/icons";
import { ProgressRing } from "@/components/ui";
import { Avatar } from "@/lib/avatars";
import { myChallenges, syncMyChallenges } from "@/lib/challenges";
import { cairoDay, myPaths, streak } from "@/lib/myprogress";
import { supabaseServer } from "@/lib/supabase/server";

const box = (bg: string) => ({ flex: 1, background: bg, border: "2px solid var(--ink)", borderRadius: 16, padding: "10px 6px", textAlign: "center" as const, display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 2 });

export default async function Page() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: prof } = await sb.from("profiles").select("name,avatar").eq("id", user!.id).single();
  const { data: isAdmin } = await sb.rpc("is_admin");
  await syncMyChallenges();
  const [{ paths, progress, studiedMinutes }, chs] = await Promise.all([myPaths(), myChallenges()]);
  const activeDays = new Set(progress.map((p) => cairoDay(new Date(p.done_at)))).size;
  const tasks = progress.filter((p) => /:d\d+:/.test(p.item_key)).length;
  const st = streak(progress.map((p) => p.done_at));
  const BG = ["#ffe2b8", "#d6ede7", "#f9dcd3"];
  return (
    <>
      <div className="row">
        <Link href="/profile/avatar" aria-label="غيّر شخصيتك"><Avatar k={prof?.avatar ?? "A1"} size={60} /></Link>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <b style={{ fontSize: 22 }}>{prof?.name || "صديقي"}</b>
          <span className="muted" dir="ltr" style={{ fontSize: 12, textAlign: "right" }}>{user!.email}</span>
        </div>
        <Link href="/profile/avatar" className="chip" aria-pressed="false" style={{ fontSize: 13, padding: "6px 12px" }}>غيّر الشخصية</Link>
      </div>
      <ProfileForm name={prof?.name ?? ""} />
      <div className="row" style={{ alignItems: "stretch" }}>
        <div style={box("#ffe2b8")}><Flame /><b style={{ fontSize: 22 }}>{st}</b><span className="muted" style={{ fontSize: 12 }}>يوم ورا بعض</span></div>
        <div style={box("#d6ede7")}><Clock /><b style={{ fontSize: 22 }}>{Math.round((studiedMinutes / 60) * 10) / 10}</b><span className="muted" style={{ fontSize: 12 }}>ساعة مذاكرة</span></div>
        <div style={box("#f9dcd3")}><Check /><b style={{ fontSize: 22 }}>{tasks}</b><span className="muted" style={{ fontSize: 12 }}>مهمة خلصتها</span></div>
      </div>
      <span className="muted" style={{ fontSize: 12, marginTop: -6 }}>{activeDays} يوم نشط من أول ما بدأت.</span>

      <b style={{ fontSize: 15 }}>مساراتي</b>
      {paths.length === 0 ? <div className="card card-dashed">لسه ما بدأتش مسار. ابدأ من تقني أو لغات.</div> : paths.map((p, i) => {
        const pct = p.totalDays ? Math.round((p.doneDays / p.totalDays) * 100) : 0;
        return (
          <Link key={p.stageKey} href={p.href} className="card" style={{ display: "flex", alignItems: "center", gap: 14, background: BG[i % 2], borderRadius: 20, padding: "10px 14px" }}>
            <ProgressRing percent={pct} />
            <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <b style={{ fontSize: 16 }}><Bidi text={p.stageName} /></b>
              <span className="muted" style={{ fontSize: 13 }}>{p.fieldTitle} · {p.totalDays ? (p.status === "finished" ? "خلّصتها" : `${p.doneDays} من ${p.totalDays} يوم`) : "لسه هتظبّط الخطة"}</span>
            </span>
          </Link>
        );
      })}

      <b style={{ fontSize: 15 }}>تحدّي</b>
      {chs.map((c) => (
        <Link key={c.id} href={`/challenge/${c.id}`} className="card" style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--selected)", boxShadow: "var(--shadow-btn)", borderRadius: 18, padding: "12px 14px" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><b style={{ fontSize: 15 }}>{c.name}</b><span style={{ fontSize: 13 }}>إنت #{c.rank} من {c.count}</span></span>
          <b style={{ fontSize: 20 }}>‹</b>
        </Link>
      ))}
      <Link href="/challenge/new" className="card" style={{ borderStyle: "dashed", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, borderRadius: 16 }}>+ تحدي جديد مع صحابك</Link>
      <Link href="/groups" className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 16, fontWeight: 800, fontSize: 15 }}><span>مجموعاتي</span><span>‹</span></Link>
      {isAdmin ? <Link href="/admin/fields" className="card card-dashed">لوحة الأدمن (المجالات والمصادر)</Link> : null}
      <SignOut />
    </>
  );
}
