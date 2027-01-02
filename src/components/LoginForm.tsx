"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type AuthState } from "@/app/actions/auth";
import { AuthPanel } from "@/components/AuthPanel";
import { Brand } from "@/components/Brand";

const initial: AuthState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signInAction, initial);

  return (
    <div className="auth">
      <div className="auth__form">
        <div className="auth__brand">
          <Link href="/" aria-label="بوصلة">
            <Brand size={24} />
          </Link>
        </div>

        <h1 className="auth__title">أهلا بيك تاني</h1>
        <p className="auth__sub">سجّل دخولك وكمّل من حيث وقفت.</p>

        <form action={formAction} className="stack" style={{ gap: 10, marginTop: 21 }}>
          <input type="hidden" name="next" value={next} />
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
              autoComplete="current-password"
            />
          </div>

          <div className="auth__row">
            <label className="checkline">
              <input type="checkbox" name="remember" defaultChecked /> فاكرني
            </label>
            <Link href="/forgot" className="auth__forgot">
              نسيت كلمة السر؟
            </Link>
          </div>

          {state.error ? <div className="form-error">{state.error}</div> : null}

          <button className="btn btn--primary btn--block" type="submit" disabled={pending}>
            {pending ? "بندخل..." : "دخول"}
          </button>
        </form>

        <div className="auth__foot">
          مفيش عندك حساب؟ <Link href="/signup">اعمل حساب</Link>
        </div>
      </div>

      <AuthPanel />
    </div>
  );
}
