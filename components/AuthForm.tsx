"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

function msg(e: string) {
  if (/invalid login/i.test(e)) return "الإيميل أو كلمة السر غلط.";
  if (/already registered/i.test(e)) return "الإيميل ده عنده حساب. جرّب تسجيل الدخول.";
  if (/password/i.test(e)) return "كلمة السر لازم 6 حروف على الأقل.";
  if (/rate limit/i.test(e)) return "محاولات كتير. استنى شوية وجرّب تاني.";
  return "حصلت مشكلة. جرّب تاني.";
}

export default function AuthForm({ mode, next }: { mode: "signup" | "login"; next?: string }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(""); setInfo(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    const name = String(f.get("name") || "").trim().slice(0, 60);
    const sb = supabaseBrowser();
    if (mode === "signup") {
      if (!name) { setErr("اكتب اسمك."); setBusy(false); return; }
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } });
      if (error) { setErr(msg(error.message)); setBusy(false); return; }
      if (!data.session) { setInfo("بعتنالك إيميل تأكيد. افتحه وبعدين سجّل دخول."); setBusy(false); return; }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { setErr(msg(error.message)); setBusy(false); return; }
    }
    router.replace(next && /^\/[a-zA-Z0-9_\-/]*$/.test(next) ? next : "/home");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      {mode === "signup" ? <label className="field">الاسم<input type="text" name="name" required maxLength={60} placeholder="اسمك اللي هيظهر" autoComplete="name" /></label> : null}
      <label className="field">الإيميل<input type="email" name="email" required dir="ltr" placeholder="name@email.com" autoComplete="email" style={{ textAlign: "left" }} /></label>
      <label className="field">كلمة السر<input type="password" name="password" required minLength={6} dir="ltr" placeholder="6 حروف على الأقل" autoComplete={mode === "signup" ? "new-password" : "current-password"} style={{ textAlign: "left" }} /></label>
      {err ? <div role="alert" className="card" style={{ borderColor: "#B3261E", color: "#B3261E", padding: 12, fontWeight: 700 }}>{err}</div> : null}
      {info ? <div role="status" className="card card-info" style={{ padding: 12 }}>{info}</div> : null}
      <div className="spacer" />
      <button type="submit" className="btn" disabled={busy}>{busy ? "ثانية..." : mode === "signup" ? "إنشاء الحساب" : "دخول"}</button>
    </form>
  );
}
