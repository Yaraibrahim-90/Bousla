"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; notice?: string };

function arabicError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "الإيميل أو كلمة السر غلط.";
  if (m.includes("email not confirmed")) return "لازم تأكد الإيميل الأول من الرسالة اللي بعتناهالك.";
  if (m.includes("already registered") || m.includes("already been registered")) return "الإيميل ده معمول بيه حساب قبل كده. جرّب تدخل.";
  if (m.includes("password should be at least")) return "كلمة السر قصيرة، لازم ٦ حروف على الأقل.";
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "الإيميل شكله مش صح.";
  if (m.includes("rate limit") || m.includes("too many")) return "محاولات كتير في وقت قصير، استنى شوية وجرب تاني.";
  if (m.includes("provider is not enabled")) return "الدخول بـGoogle مش متفعّل على المشروع لسه.";
  return message;
}

export async function signUpAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const terms = formData.get("terms");

  if (!name) return { error: "اكتب اسمك الأول." };
  if (!email.includes("@")) return { error: "اكتب إيميل صح." };
  if (password.length < 6) return { error: "كلمة السر لازم ٦ حروف على الأقل." };
  if (!terms) return { error: "لازم توافق على الشروط وسياسة الخصوصية." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });

  if (error) return { error: arabicError(error.message) };
  if (!data.user) return { error: "حصلت مشكلة في إنشاء الحساب، جرب تاني." };

  // the DB trigger writes the profile too; this keeps the name correct if the trigger is missing
  await supabase.from("profiles").upsert({ id: data.user.id, name, email });

  if (!data.session) {
    return { notice: `بعتنا رسالة تأكيد على ${email}. افتحها واضغط على اللينك وبعدها ادخل.` };
  }

  const next = String(formData.get("next") ?? "/onboarding/known");
  redirect(next.startsWith("/") ? next : "/onboarding/known");
}

export async function signInAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/app");

  if (!email || !password) return { error: "اكتب الإيميل وكلمة السر." };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: arabicError(error.message) };

  redirect(next.startsWith("/") ? next : "/app");
}

export async function googleAction(): Promise<void> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordResetAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  if (!email.includes("@")) return { error: "اكتب الإيميل اللي سجلت بيه." };
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/reset`,
  });
  if (error) return { error: arabicError(error.message) };
  return { notice: `لو فيه حساب على ${email}، بعتنالك لينك تغيّر منه كلمة السر. افتح الرسالة واضغط اللينك.` };
}

export async function setNewPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const password = String(formData.get("password") ?? "");
  const again = String(formData.get("again") ?? "");
  if (password.length < 6) return { error: "كلمة السر لازم ٦ حروف على الأقل." };
  if (password !== again) return { error: "الكلمتين مش زي بعض." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: arabicError(error.message) };
  redirect("/app");
}
