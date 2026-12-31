import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

/* The header on the onboarding screens: mascot mark, nav with its icons, auth buttons.
   Icon art is lifted from the design pages at native size (public/icons). */
const NAV = [
  { label: "الرئيسية", icon: "nav-home", w: 18, h: 15 },
  { label: "تقني", icon: "nav-tech", w: 16, h: 14 },
  { label: "لغات", icon: "nav-lang", w: 18, h: 12 },
  { label: "اكتشف", icon: "nav-compass", w: 17, h: 15 },
  { label: "مجموعاتي", icon: "nav-people", w: 15, h: 12 },
];

export async function OnboardingHead() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <header className="site-head site-head--ob">
      <Link href="/" className="obhead__brand">
        <span className="obhead__name">بوصلـة</span>
        <img src="/icons/logo-mascot.png" width={20} height={24} alt="" />
      </Link>
      <nav className="nav nav--ob">
        {NAV.map((n) => (
          <span key={n.label} className="nav__item nav__item--icon">
            <img src={`/icons/${n.icon}.png`} width={n.w} height={n.h} alt="" />
            {n.label}
          </span>
        ))}
      </nav>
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
