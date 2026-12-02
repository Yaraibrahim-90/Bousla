import Link from "next/link";
import type { CourseRow } from "@/lib/catalog";
import Bidi from "@/components/Bidi";

const TYPE: Record<string, string> = { playlist: "فيديو", video: "فيديو", website: "موقع", book: "كتاب" };
type C = CourseRow & { sources: number; types: string[]; roadmaps: number };

export default function CoursesList({ courses }: { courses: C[] }) {
  if (!courses.length) return <div className="card card-dashed">لسه مفيش كورسات هنا. قريباً.</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {courses.map((c) => {
        const kinds = [...new Set(c.types.map((t) => TYPE[t] ?? t))].join("، ");
        return (
          <Link key={c.id} href={`/courses/${c.id}`} className="card" style={{ display: "flex", flexDirection: "column", gap: 4, padding: "12px 14px", borderRadius: 18 }}>
            <b style={{ fontSize: 16 }}><Bidi text={c.title} /></b>
            <span className="muted" style={{ fontSize: 12 }}>{c.sources} مصادر · {kinds}</span>
            {c.roadmaps ? <span style={{ alignSelf: "flex-start", fontSize: 11, fontWeight: 800, padding: "2px 8px", border: "1.5px solid var(--ink)", borderRadius: 8, background: "var(--orange-lt, #FFE2B8)" }}>موجود في {c.roadmaps === 1 ? "مسار واحد" : `${c.roadmaps} مسارات`}</span> : null}
          </Link>
        );
      })}
    </div>
  );
}
