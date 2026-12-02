"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function SelectSource({ stageKey, sourceId, type, backHref }: { stageKey: string; sourceId: string; type: string; backHref: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick() {
    setBusy(true); setErr("");
    const sb = supabaseBrowser();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const { data: cur } = await sb.from("stage_choices").select("source_ids").eq("user_id", user.id).eq("stage_key", stageKey).maybeSingle();
    const ids: string[] = cur?.source_ids ?? [];
    let keep: string[] = [];
    if (ids.length) {
      const { data: rows } = await sb.from("sources").select("id,type").in("id", ids);
      keep = (rows ?? []).filter((r) => r.type !== type).map((r) => r.id);
    }
    const { error } = await sb.from("stage_choices").upsert({ user_id: user.id, stage_key: stageKey, source_ids: [...keep, sourceId], updated_at: new Date().toISOString() });
    if (error) { setErr("ماتحفظش. جرّب تاني."); setBusy(false); return; }
    router.push(backHref); router.refresh();
  }
  return (
    <>
      {err ? <div role="alert" className="card" style={{ borderColor: "#B3261E", color: "#B3261E" }}>{err}</div> : null}
      <button type="button" className="btn" disabled={busy} onClick={pick} style={{ marginBottom: 14 }}>{busy ? "ثانية..." : "اختار ده"}</button>
    </>
  );
}
