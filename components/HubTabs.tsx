import Link from "next/link";

export default function HubTabs({ base, tab }: { base: string; tab: "roadmaps" | "courses" }) {
  const t = (on: boolean) => ({ flex: 1, height: 42, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--ink)", borderRadius: 12, fontSize: 14, fontWeight: 800, background: on ? "var(--orange-lt, #FFE2B8)" : "#fff", boxShadow: on ? "0 3px 0 var(--ink)" : "none" } as const);
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <Link href={base} style={t(tab === "roadmaps")}>المسارات</Link>
      <Link href={`${base}?tab=courses`} style={t(tab === "courses")}>الكورسات</Link>
    </div>
  );
}
