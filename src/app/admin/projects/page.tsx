import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { ar, PROJECT_STATUS_LABEL } from "@/lib/format";

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdmin();
  const { data: projectRows } = await supabase
    .from("projects")
    .select("id, status, stage_id, user_id, submitted_at")
    .order("submitted_at", { ascending: false });
  const projects = (projectRows ?? []) as { id: string; status: string; stage_id: string; user_id: string; submitted_at: string | null }[];
  const { data: stageRows } = await supabase.from("stages").select("id, ord, name_ar");
  const stages = (stageRows ?? []) as { id: string; ord: number; name_ar: string }[];
  const { data: profileRows } = await supabase.from("profiles").select("id, name, email");
  const profiles = (profileRows ?? []) as { id: string; name: string | null; email: string | null }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">المشاريع</h1>
        <p className="page-sub">{projects.length ? `${ar(projects.length)} مشروع` : "مفيش مشاريع لسه"}</p>
      </div>
      <section className="me-card">
        <div className="me-card__head">
          <h2 className="me-card__title">كل المشاريع</h2>
        </div>
        {projects.length ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>الطالب</th>
                <th>المرحلة</th>
                <th>الحالة</th>
                <th>اتسلم</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {projects.map((row) => {
                const profile = profiles.find((p) => p.id === row.user_id);
                const stage = stages.find((s) => s.id === row.stage_id);
                return (
                  <tr key={row.id}>
                    <td>{profile?.name || profile?.email || "طالب"}</td>
                    <td>{stage ? `المرحلة ${ar(stage.ord)}: ${stage.name_ar}` : "—"}</td>
                    <td>{PROJECT_STATUS_LABEL[row.status] ?? row.status}</td>
                    <td>{row.submitted_at ? new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(new Date(row.submitted_at)) : "—"}</td>
                    <td><Link className="btn btn--sm" href={`/admin/reviews/${row.id}`}>شوف</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="me-empty">مفيش مشاريع مسلّمة لسه.</p>
        )}
      </section>
    </div>
  );
}
