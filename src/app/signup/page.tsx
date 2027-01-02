import { Suspense } from "react";
import { SignupForm } from "./form";
import { AuthPanel } from "@/components/AuthPanel";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="auth">
          <div className="auth__form">
            <div className="auth__brand" />
            <h1 className="auth__title">اعمل حسابك</h1>
            <p className="auth__sub">دقيقتين وتكون جوه أول مسار.</p>
          </div>
          <AuthPanel steps />
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
