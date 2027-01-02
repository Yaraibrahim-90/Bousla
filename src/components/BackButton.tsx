"use client";

import { usePathname, useRouter } from "next/navigation";

/** one back control for every inner screen — it steps back in history, not to a guessed parent */
export function BackButton() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  if (pathname === "/app" || pathname === "/app/") return null;
  return (
    <button className="round-btn round-btn--back" type="button" onClick={() => router.back()} aria-label="رجوع">
      <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
        <path d="M7.4 1.4 1.6 7.5l5.8 6.1" stroke="#33200f" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
