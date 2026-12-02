import Link from "next/link";
import FieldList from "@/components/FieldList";
import HubTabs from "@/components/HubTabs";
import CoursesList from "@/components/CoursesList";
import { listCourses, listFields } from "@/lib/catalog";

export default async function Tech({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "courses" ? "courses" : "roadmaps";
  if (tab === "courses") return (<><h1 style={{ fontSize: 30 }}>تقني</h1><HubTabs base="/tech" tab="courses" /><CoursesList courses={await listCourses("tech")} /></>);
  const fields = await listFields("tech");
  return (
    <>
      <h1 style={{ fontSize: 30 }}>تقني</h1>
      <HubTabs base="/tech" tab="roadmaps" />
      <p className="muted">اختار مجال تعرفه، أو خلّينا نساعدك تكتشف.</p>
      <span style={{ fontSize: 14, fontWeight: 800 }}>عارف عايز إيه؟</span>
      <FieldList fields={fields} />
      <div className="spacer" />
      <Link href="/tech/custom" className="card" style={{ borderStyle: "dashed", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderRadius: 16 }}>
        <span style={{ display: "flex", flexDirection: "column" }}>
          <b style={{ fontSize: 15 }}>عندي كورس أو مصدر خاص</b>
          <span className="muted" style={{ fontSize: 12 }}>حوّله لخطة بوقتك</span>
        </span>
        <b style={{ fontSize: 20 }}>‹</b>
      </Link>
      <Link href="/tech/questions" className="card" style={{ background: "var(--orange)", boxShadow: "0 5px 0 var(--ink)", borderRadius: 22, padding: 18, display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 22, fontWeight: 800 }}>مش عارف أبدأ منين؟</span>
        <span style={{ fontSize: 15, lineHeight: 1.6 }}>5 أسئلة اختيار، ونرشحلك مجالات تجرّبها 3 أيام قبل ما تلتزم.</span>
        <span style={{ alignSelf: "flex-start", background: "var(--ink)", color: "var(--bg)", borderRadius: 12, padding: "8px 18px", fontSize: 16, fontWeight: 800 }}>ساعدوني أختار</span>
      </Link>
    </>
  );
}
