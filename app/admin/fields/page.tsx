import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import AdminFields from "@/components/AdminFields";
import type { CourseRow, FieldRow, StageRow } from "@/lib/catalog";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const [{ data: f }, { data: s }, { data: c }] = await Promise.all([admin.sb.from("fields").select("*").order("section").order("position"), admin.sb.from("stages").select("*").order("position"), admin.sb.from("courses").select("*").order("title")]);
  return (
    <main className="screen" style={{ height: "auto", minHeight: "100dvh" }}>
      <div className="screen-body" style={{ padding: 20 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26 }}>المجالات والرود ماب</h1>
          <span style={{ display: "flex", gap: 8 }}><Link href="/admin/sources" className="chip" aria-pressed="false">المصادر</Link><Link href="/admin/quiz" className="chip" aria-pressed="false">الأسئلة</Link></span>
        </div>
        <AdminFields fields={(f ?? []) as FieldRow[]} stages={(s ?? []) as StageRow[]} courses={(c ?? []) as CourseRow[]} />
      </div>
    </main>
  );
}
