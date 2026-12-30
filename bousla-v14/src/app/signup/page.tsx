"use client";

import Link from "next/link";
import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signUpAction, type AuthState } from "@/app/actions/auth";
import { AuthPanel } from "@/components/AuthPanel";
import { Brand } from "@/components/Brand";

const initial: AuthState = {};

function SignupForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initial);
  const next = useSearchParams().get("next") ?? "/onboarding/field";

  return (
    <div className="auth">
      <div className="auth__form">
        <div className="auth__brand">
          <Link href="/" aria-label="بوصلة">
            <Brand size={24} />
          </Link>
        </div>

        <h1 className="auth__title">اعمل حسابك</h1>
        <p className="auth__sub">دقيقتين وتكون جوه أول مسار.</p>

        <div className="auth__chips">
          <span className="auth__chip auth__chip--on">
            <b>١</b> بياناتك
          </span>
          <span className="auth__chip">
            <b>٢</b> مجالك
          </span>
          <span className="auth__chip">
            <b>٣</b> وقتك
          </span>
        </div>

        <form action={formAction} className="stack" style={{ gap: 10, marginTop: 20 }}>
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="label" htmlFor="name">
              الاسم
            </label>
            <input className="input" id="name" name="name" placeholder="اسمك زي ما تحب ناديك" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="email">
              الايميل
            </label>
            <input
              className="input"
              id="email"
              name="email"
              type="email"
              dir="ltr"
              placeholder="name@email.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              كلمة السر
            </label>
            <input
              className="input"
              id="password"
              name="password"
              type="password"
              placeholder="٦ حروف على الأقل"
              autoComplete="new-password"
            />
          </div>

          <label className="checkline">
            <input type="checkbox" name="terms" /> اوافق على <a href="/terms" target="_blank" rel="noreferrer">الشروط</a> و<a href="/privacy" target="_blank" rel="noreferrer">سياسة الخصوصية</a>
          </label>

          {state.error ? <div className="form-error">{state.error}</div> : null}
          {state.notice ? <div className="form-note">{state.notice}</div> : null}

          <button className="btn btn--primary btn--block" type="submit" disabled={pending}>
            {pending ? "بنجهز حسابك..." : "إنشاء الحساب"}
          </button>
        </form>

        <div className="auth__foot">
          عندك حساب؟ <Link href="/login">يبقى دخول</Link>
        </div>
      </div>

      <AuthPanel steps />
    </div>
  );

}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
