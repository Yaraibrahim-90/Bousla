"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function JoinButton({ kind, code, label }: { kind: "challenge" | "group"; code: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <>
      {err ? <div role="alert" style={{ color: "#B3261E", fontWeight: 700 }}>{err}</div> : null}
      <button className="btn" disabled={busy} onClick={async () => {
        setBusy(true); setErr("");
        const { data, error } = await supabaseBrowser().rpc(kind === "challenge" ? "join_challenge" : "join_group", { p_code: code });
        if (error || !data) { setErr("ماقدرتش أدخلك. جرّب تاني."); setBusy(false); return; }
        router.push(kind === "challenge" ? `/challenge/${data}` : `/groups/${data}`);
      }}>{busy ? "ثانية..." : label}</button>
    </>
  );
}
