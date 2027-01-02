import Link from "next/link";
import { Brand } from "@/components/Brand";
import { QUESTIONS } from "@/content/onboarding";
import { createClient } from "@/lib/supabase/server";

/* Public header used on the landing page and the onboarding screens. */
export async function SiteHead() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <header className="site-head">
      <Brand size={25} />
      <div className="site-head__actions">
        {user ? (
          <Link href="/app" className="btn btn--primary">
            النهاردة
          </Link>
        ) : (
          <>
            <Link href="/login" className="btn">
              دخول
            </Link>
            <Link href="/signup" className="btn btn--primary">
              ابدأ مجانًا
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

/* Five-step progress strip from design pages 6-9: three pale, one orange, one teal. */
export function Progress({ step = 1 }: { step?: number }) {
  const bars = QUESTIONS.map((_, i) => (i + 1 < step ? "is-teal" : i + 1 === step ? "is-orange" : ""));
  return (
    <div className="prog">
      {bars.map((cls, i) => (
        <span key={i} className={`prog__bar ${cls}`} />
      ))}
    </div>
  );
}

export function OnboardingShell({
  title,
  sub,
  skip = "/app",
  children,
}: {
  title: string;
  sub: string;
  skip?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="site">
      <SiteHead />
      <Progress />
      <h1 className="ob__title">{title}</h1>
      <p className="ob__sub">{sub}</p>
      {children}
      <div className="ob__skip">
        <Link href={skip}>تخطى دلوقتي -</Link>
      </div>
    </main>
  );
}

export type Choice = {
  href: string;
  tone: "peach" | "teal";
  icon: React.ReactNode;
  title: string;
  body: React.ReactNode;
  cta: string;
};

export function ChoiceCards({ choices }: { choices: Choice[] }) {
  return (
    <div className="ob__cards">
      {choices.map((c) => (
        <div key={c.title} className={`obcard obcard--${c.tone}`}>
          <span className="obcard__icon">{c.icon}</span>
          <h2 className="obcard__title">{c.title}</h2>
          <p className="obcard__body">{c.body}</p>
          <Link href={c.href} className={`btn btn--block ${c.tone === "peach" ? "btn--primary" : ""}`}>
            {c.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}
