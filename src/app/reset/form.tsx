"use client";

import { useActionState } from "react";
import { setNewPasswordAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export function ResetForm() {
  const [state, formAction, pending] = useActionState(setNewPasswordAction, initial);
  return (
    <div className="auth">
      <div className="auth__form">
        <h1 className="auth__title">كلمة سر جديدة</h1>
        <p className="auth__sub">اكتب كلمة السر الجديدة مرتين.</p>
        <form action={formAction} className="stack" style={{ gap: 10, marginTop: 21 }}>
          <div>
            <label className="label" htmlFor="password">
              كلمة السر الجديدة
            </label>
            <input className="input" id="password" name="password" type="password" placeholder="٦ حروف على الأقل" autoComplete="new-password" />
          </div>
          <div>
            <label className="label" htmlFor="again">
              تاني مرة
            </label>
            <input className="input" id="again" name="again" type="password" autoComplete="new-password" />
          </div>
          {state.error ? <div className="form-error">{state.error}</div> : null}
          <button className="btn btn--primary btn--block" type="submit" disabled={pending}>
            {pending ? "بنحفظ..." : "احفظ"}
          </button>
        </form>
      </div>
    </div>
  );
}
