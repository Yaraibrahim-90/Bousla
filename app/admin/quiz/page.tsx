import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import AdminQuiz from "@/components/AdminQuiz";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const [{ data: q }, { data: o }, { data: f }] = await Promise.all([
    admin.sb.from("quiz_questions").select("*").order("position"),
    admin.sb.from("quiz_options").select("*"),
    admin.sb.from("fields").select("slug").eq("section", "tech").eq("published", true),
  ]);
  return (
    <main className="screen" style={{ height: "auto", minHeight: "100dvh" }}>
      <div className="screen-body" style={{ padding: 20 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 26 }}>أسئلة الترشيح</h1>
          <Link href="/admin/fields" className="chip" aria-pressed="false">المجالات</Link>
        </div>
        <AdminQuiz questions={q ?? []} options={o ?? []} slugs={(f ?? []).map((x) => x.slug as string)} />
      </div>
    </main>
  );
}
