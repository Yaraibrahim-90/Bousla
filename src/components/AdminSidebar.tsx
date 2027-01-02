"use client";

import Link from "next/link";
import { ar } from "@/lib/format";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import { ClockIcon, CompassMark, FolderIcon, SparkIcon, TranslateIcon, UsersIcon } from "@/components/Icons";

const ADMIN_NAV = [
  { href: "/admin", label: "نظرة عامة", icon: ClockIcon },
  { href: "/admin/students", label: "الطلاب", icon: FolderIcon },
  { href: "/admin/tracks", label: "المسارات", icon: SparkIcon },
  { href: "/admin/sources", label: "المصادر", icon: TranslateIcon },
  { href: "/admin/courses", label: "الكورسات", icon: FolderIcon },
  { href: "/admin/quizzes", label: "الكويزات", icon: CompassMark },
  { href: "/admin/projects", label: "المشاريع", icon: FolderIcon },
  { href: "/admin/reviews", label: "المراجعات", icon: ClockIcon },
  { href: "/admin/community", label: "المجتمع", icon: UsersIcon },
  { href: "/admin/stats", label: "الإحصائيات", icon: ClockIcon },
  { href: "/admin/notifications", label: "الإشعارات", icon: ClockIcon },
];

export function AdminSidebar({
  email,
  pendingReviews,
}: {
  email: string;
  pendingReviews: number;
}) {
  const pathname = usePathname() ?? "/admin";
  return (
    <aside className="sidebar">
      <Link href="/admin" className="sidebar__brand">
        <img src="/icons/logo-mascot.png" width={24} height={29} alt="" />
        بوصلـة
      </Link>

      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className={`nav-item${active ? " nav-item--on" : ""}`}>
            <Icon size={15} />
            {item.label}
          </Link>
        );
      })}

      <div className="sidebar__foot">
        {pendingReviews > 0 ? (
          <div className="plan-box">
            <div className="row row--between">
              <span className="small bold">مستني مراجعة</span>
              <span className="pill pill--sm pill--on">{ar(pendingReviews)}</span>
            </div>
            <div className="tiny muted">مشاريع محتاجة قرار النهاردة</div>
          </div>
        ) : null}

        <div className="user-box">
          <span className="user-box__avatar">{email.slice(0, 1) || "ب"}</span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="small bold" style={{ lineHeight: 1.2 }}>
              {email.split("@")[0]}
            </div>
            <div className="tiny muted user-box__mail" dir="ltr" style={{ textAlign: "right" }}>
              {email}
            </div>
          </div>
          <form action={signOutAction}>
            <button className="tiny muted" type="submit" style={{ background: "none", border: 0, cursor: "pointer" }}>
              خروج
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
