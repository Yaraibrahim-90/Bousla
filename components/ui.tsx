import Link from "next/link";
import type { ReactNode } from "react";

export function Button({ href, children, ghost = false }: { href: string; children: ReactNode; ghost?: boolean }) {
  return (
    <Link href={href} className={ghost ? "btn btn-ghost" : "btn"}>
      {children}
    </Link>
  );
}

export function Card({ children, variant }: { children: ReactNode; variant?: "selected" | "dashed" | "info" }) {
  const cls = ["card", variant ? `card-${variant}` : ""].join(" ").trim();
  return <div className={cls}>{children}</div>;
}

export function Chip({ children, selected = false }: { children: ReactNode; selected?: boolean }) {
  return (
    <button type="button" className="chip" aria-pressed={selected}>
      {children}
    </button>
  );
}

export function Option({ title, sub, selected = false }: { title: string; sub?: string; selected?: boolean }) {
  return (
    <button type="button" role="radio" aria-checked={selected} className="opt">
      <span className="dot" />
      <span style={{ display: "flex", flexDirection: "column" }}>
        <span className="t">{title}</span>
        {sub ? <span className="s">{sub}</span> : null}
      </span>
    </button>
  );
}

export function BackButton({ href }: { href: string }) {
  return (
    <Link href={href} aria-label="رجوع" className="back">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 6l-6 6 6 6" transform="scale(-1 1) translate(-24 0)" />
      </svg>
    </Link>
  );
}

export function ProgressRing({ percent }: { percent: number }) {
  const circ = 2 * Math.PI * 22;
  const dash = (circ * Math.min(Math.max(percent, 0), 100)) / 100;
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" role="img" aria-label={`${percent}%`}>
      <circle cx="27" cy="27" r="22" fill="none" stroke="var(--line)" strokeWidth="6" />
      <circle cx="27" cy="27" r="22" fill="none" stroke="var(--teal)" strokeWidth="6" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 27 27)" />
      <text x="27" y="31" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--ink)">{percent}%</text>
    </svg>
  );
}

export type TaskKind = "فيديو" | "موقع" | "كتاب" | "أسئلة";
const TASK_COLOR: Record<TaskKind, string> = { "فيديو": "var(--orange)", "موقع": "#a9d6cc", "كتاب": "#f2c98a", "أسئلة": "#d9c7f0" };

export function TaskCard({ n, kind, title, detail, minutes }: { n: number; kind: TaskKind; title: string; detail: string; minutes: number }) {
  return (
    <div className="task">
      <span className="n" style={{ background: TASK_COLOR[kind] }}>{n}</span>
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ display: "flex", justifyContent: "space-between" }}>
          <span className="k">{kind}</span>
          <span className="m">{minutes} دقيقة</span>
        </span>
        <span className="tt">{title}</span>
        <span className="d">{detail}</span>
      </span>
    </div>
  );
}

export function Mascot({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="28" r="16" fill="var(--orange)" />
      <circle cx="18" cy="26" r="2.5" fill="var(--ink)" />
      <circle cx="30" cy="26" r="2.5" fill="var(--ink)" />
      <path d="M19 33q5 4 10 0" stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M24 12c0-5 4-8 9-8 0 5-4 8-9 8z" fill="var(--teal)" />
      <path d="M24 12v4" stroke="var(--teal)" strokeWidth="2" />
    </svg>
  );
}
