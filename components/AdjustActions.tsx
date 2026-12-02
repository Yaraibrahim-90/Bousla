"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function AdjustActions({ stageKey, base }: { stageKey: string; base: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function run(kind: "restart" | "stop") {
    if (!confirm(kind === "restart" ? "ترجع للأول؟ التعليمات اللي علّمت عليها في المرحلة دي هتتمسح." : "توقف المسار ده؟ المصادر والخطة هتتمسح، وتقدر تبدأه تاني.")) return;
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const r1 = await sb.from("progress").delete().eq("user_id", user.id).like("item_key", `${stageKey}:d%`);
    let r2 = null;
    if (kind === "stop") { r2 = await sb.from("stage_plans").delete().eq("user_id", user.id).eq("stage_key", stageKey); await sb.from("stage_choices").delete().eq("user_id", user.id).eq("stage_key", stageKey); }
    if (r1.error || r2?.error) { setErr("حصلت مشكلة. جرّب تاني."); setBusy(false); return; }
    await fetch("/api/sync", { method: "POST" }).catch(() => {});
    router.push(kind === "stop" ? "/home" : `${base}/plan`); router.refresh();
  }
  const row = { display: "flex", flexDirection: "column" as const, gap: 2 };
  return (
    <>
      <Link href={`${base}/tune`} className="card" style={{ ...row, borderRadius: 18 }}><b style={{ fontSize: 16 }}>غيّر الوقت اليومي</b><span className="muted" style={{ fontSize: 13 }}>ساعة ← نص ساعة، أو العكس. هنعيد حساب الأيام والأسابيع.</span></Link>
      <Link href={`${base}/sources`} className="card" style={{ ...row, borderRadius: 18 }}><b style={{ fontSize: 16 }}>غيّر المصادر</b><span className="muted" style={{ fontSize: 13 }}>اختار مصدر تاني للمرحلة دي.</span></Link>
      <button type="button" disabled={busy} onClick={() => run("restart")} className="card" style={{ ...row, borderRadius: 18, textAlign: "start", cursor: "pointer", fontFamily: "inherit", color: "var(--ink)" }}><b style={{ fontSize: 16 }}>ابدأ المرحلة من الأول</b><span className="muted" style={{ fontSize: 13 }}>بتمسح علامات الإنجاز بس. مصادرك ووقتك زي ما هم.</span></button>
      <button type="button" disabled={busy} onClick={() => run("stop")} className="card" style={{ ...row, borderRadius: 18, textAlign: "start", cursor: "pointer", fontFamily: "inherit", color: "#B3261E", borderColor: "#B3261E" }}><b style={{ fontSize: 16 }}>أوقف المسار</b><span style={{ fontSize: 13 }}>بتمسح المصادر والخطة والإنجاز للمرحلة دي.</span></button>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
    </>
  );
}
