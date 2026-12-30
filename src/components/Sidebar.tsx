"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAction } from "@/app/actions/auth";
import {
  ClockIcon,
  CompassMark,
  FolderIcon,
  GearIcon,
  RouteIcon,
  SparkIcon,
  TranslateIcon,
  UsersIcon,
} from "@/components/Icons";
import { ar, nounFor, nouns } from "@/lib/format";
import { NotificationBell } from "@/components/NotificationBell";

type Props = {
  name: string;
  email: string;
  doneStages: number;
  totalStages: number;
  trackName: string | null;
  streak: { days: number; dots: boolean[] };
  stageLabel: string | null;
};

const NAV: { href: string; label: string; icon: typeof ClockIcon; off?: boolean }[] = [
  { href: "/app", label: "النهاردة", icon: ClockIcon },
  { href: "/app/tracks", label: "تقني", icon: SparkIcon },
  { href: "/app/languages", label: "لغات", icon: TranslateIcon },
  { href: "/app/me", label: "مساري", icon: RouteIcon },
  { href: "/app/community", label: "المجتمع", icon: UsersIcon },
  { href: "/app/profile", label: "ملفي", icon: FolderIcon },
];

export function Sidebar({ name, email, doneStages, totalStages, trackName, streak, stageLabel }: Props) {
  const pathname = usePathname() ?? "/app";
  const pct = totalStages ? Math.round((doneStages / totalStages) * 100) : 0;

  return (
    <aside className="sidebar">
      <Link href="/app" className="sidebar__brand">
        <img src="/icons/logo-mascot.png" width={24} height={29} alt="" />
        بوصلـة
      </Link>

      <NotificationBell />

      {NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/app"
            ? pathname === "/app"
            : item.href === "/app/track"
              ? pathname === "/app/track" || pathname.startsWith("/app/track/")
              : pathname.startsWith(item.href);
        if (item.off) {
          return (
            <span key={item.href} className="nav-item nav-item--off" title="بيتبني في دفعة تانية">
              <Icon size={15} />
              {item.label}
            </span>
          );
        }
        return (
          <Link key={item.href} href={item.href} className={`nav-item${active ? " nav-item--on" : ""}`}>
            <Icon size={15} />
            {item.label}
          </Link>
        );
      })}

      <div className="sidebar__divider" />

      <Link href="/app/settings" className={`nav-item${pathname.startsWith("/app/settings") ? " nav-item--on" : ""}`}>
        <GearIcon size={15} />
        الإعدادات
      </Link>

      <div className="sidebar__foot">
        {trackName ? <div className="streak-box">
          <div className="row row--between">
            <span className="small bold">ستريك</span>
            <span className="pill pill--sm pill--on">{streak.days > 0 ? `${ar(streak.days)} ${nounFor(streak.days, nouns.day)}` : "لسه مبدتيش"}</span>
          </div>
          <div className="streak-dots">
            {streak.dots.map((on, i) => (
              <span key={i} className={`streak-dot${on ? " streak-dot--on" : ""}`}>
                {on ? (
                  <svg width="8" height="7" viewBox="0 0 8 7" fill="none">
                    <path d="M1 3.4 3 5.4 7 1.2" stroke="#fdf7ec" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </span>
            ))}
          </div>
        </div> : null}

        {trackName ? <div className="plan-box">
          <div className="row row--between">
            <span className="small bold">خطتك</span>
            {stageLabel ? <span className="pill pill--sm pill--on">{stageLabel}</span> : null}
          </div>
          <div className="progress">
            <span style={{ width: `${pct}%` }} />
          </div>
          <div className="tiny muted">{doneStages === 0 ? "لسه مبدتيش" : `${ar(doneStages)} من ${ar(totalStages)} ${nounFor(totalStages, nouns.stage)}`}</div>
        </div> : null}

        <div className="user-box">
          <span className="user-box__avatar">{name.slice(0, 1) || "ب"}</span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="small bold" style={{ lineHeight: 1.2 }}>
              {name}
            </div>
            <div className="tiny muted user-box__email" style={{ direction: "ltr", textAlign: "right", fontSize: 9.5 }}>
              {email}
            </div>
          </div>
          <form action={signOutAction}>
            <button className="tiny muted" style={{ background: "none", border: 0 }} type="submit">
              خروج
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
