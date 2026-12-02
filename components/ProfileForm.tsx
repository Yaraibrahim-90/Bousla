"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const [v, setV] = useState(name);
  const [msg, setMsg] = useState("");
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label className="field">اسمك<input value={v} maxLength={60} onChange={(e) => setV(e.target.value)} /></label>
      {v.trim() !== name ? <button className="btn" onClick={async () => {
        const sb = supabaseBrowser();
        const { data: { user } } = await sb.auth.getUser();
        if (!user) return;
        const { error } = await sb.from("profiles").update({ name: v.trim().slice(0, 60) }).eq("id", user.id);
        if (!error) await sb.rpc("refresh_my_identity");
        setMsg(error ? "حصلت مشكلة، جرّب تاني" : "اتحفظ ✓");
        router.refresh();
      }}>احفظ</button> : null}
      {msg ? <span className="muted" style={{ fontSize: 13 }}>{msg}</span> : null}
    </div>
  );
}
