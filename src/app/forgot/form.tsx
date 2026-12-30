"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordResetAction, type AuthState } from "@/app/actions/auth";
import { Brand } from "@/components/Brand";

const initial: AuthState = {};

export function ForgotForm() {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, initial);
  return (
    <div className="auth">
      <div className="auth__form">
        <div className="auth__brand">
          <Link href="/" aria-label="بوصلة">
            <Brand size={24} />
          </Link>
        </div>
        <h1 className="auth__title">نسيت كلمة السر</h1>
        <p className="auth__sub">اكتب إيميلك وهنبعتلك لينك تغيّر منه كلمة السر.</p>

        <form action={formAction} className="stack" style={{ gap: 10, marginTop: 21 }}>
          <div>
            <label className="label" htmlFor="email">
              الايميل
            </label>
            <input className="input" id="email" name="email" type="email" dir="ltr" placeholder="name@email.com" autoComplete="email" />
          </div>
          {state.error ? <div className="form-error">{state.error}</div> : null}
          {state.notice ? <div className="form-notice">{state.notice}</div> : null}
          <button className="btn btn--primary btn--block" type="submit" disabled={pending}>
            {pending ? "بنبعت..." : "ابعت اللينك"}
          </button>
        </form>

        <div className="auth__foot">
          <Link href="/login">رجوع للدخول</Link>
        </div>
      </div>
    </div>
  );
}
