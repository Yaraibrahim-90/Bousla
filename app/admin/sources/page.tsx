import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import AdminSources from "@/components/AdminSources";

export default async function Page() {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const { data } = await admin.sb.from("sources").select("id,stage_key,type,title,language,parts").order("created_at", { ascending: false });
  const [{ data: f }, { data: st }] = await Promise.all([admin.sb.from("fields").select("id,title").order("section").order("position"), admin.sb.from("stages").select("key,name,field_id,position").order("position")]);
  const stages = (st ?? []).map((s) => ({ id: s.key, name: `${(f ?? []).find((x) => x.id === s.field_id)?.title ?? ""} › ${s.name}` }));
  return (
    <main className="screen" style={{ height: "auto", minHeight: "100dvh" }}>
      <div className="screen-body" style={{ padding: 20 }}>
        <div className="row" style={{ justifyContent: "space-between" }}><h1 style={{ fontSize: 26 }}>إضافة مصدر (أدمن)</h1><Link href="/admin/fields" className="chip" aria-pressed="false">المجالات</Link></div>
        <AdminSources stages={stages} existing={(data ?? []).map((r) => ({ id: r.id, stage_key: r.stage_key, type: r.type, title: r.title, language: r.language, count: Array.isArray(r.parts) ? r.parts.length : 0 }))} />
      </div>
    </main>
  );
}
