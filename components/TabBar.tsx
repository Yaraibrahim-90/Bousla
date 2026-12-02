"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const icon = (d: ReactNode) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const TABS = [
  { href: "/home", label: "الرئيسية", icon: icon(<path d="M4 11l8-7 8 7v9H4z" />) },
  { href: "/languages", label: "لغات", icon: icon(<path d="M4 5h16v11H9l-5 4z" />) },
  { href: "/tech", label: "تقني", icon: icon(<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" />) },
  { href: "/discovery", label: "اكتشف", icon: icon(<><circle cx="12" cy="12" r="9" /><path d="M15 9l-2 5-5 1 2-5z" /></>) },
  { href: "/profile", label: "ملفي", icon: icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>) },
];

export default function TabBar() {
  const path = usePathname();
  return (
    <nav className="tabbar" aria-label="التنقل">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} className="tab" aria-current={path.startsWith(t.href) ? "page" : undefined}>
          {t.icon}
          <span>{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
