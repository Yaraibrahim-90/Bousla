import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdmin();

  const [enrollRes, profileRes, trackRes, stageRes, taskRes, resultRes, projectRes] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id, user_id, track_id, current_stage_id, started_at")
      .order("started_at", { ascending: false }),
    supabase.from("profiles").select("id, name, email, role"),
    supabase.from("tracks").select("id, name_ar"),
    supabase.from("stages").select("id, ord, name_ar"),
    supabase
      .from("day_tasks")
      .select("enrollment_id, status, done_at")
      .order("done_at", { ascending: false })
      .limit(1000),
    supabase.from("task_results").select("id, correct, total"),
    supabase.from("projects").select("id, status, stage_id, user_id, submitted_at"),
  ]);
  const { data: enrollRows } = enrollRes;
  const enrollments = (enrollRows ?? []) as {
    id: string;
    user_id: string;
    track_id: string;
    current_stage_id: string | null;
    started_at: string | null;
  }[];

  const { data: profileRows } = profileRes;
  const profiles = (profileRows ?? []) as { id: string; name: string | null; email: string | null; role: string }[];

  const { data: trackRows } = trackRes;
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];

  const { data: stageRows } = stageRes;
  const stages = (stageRows ?? []) as { id: string; ord: number; name_ar: string }[];

  const { data: taskRows } = taskRes;
  const tasks = (taskRows ?? []) as { enrollment_id: string; status: string; done_at: string | null }[];

  const { data: resultRows } = resultRes;
  const results = (resultRows ?? []) as { id: string; correct: number | null; total: number | null }[];
  const answered = results.reduce((sum, r) => sum + (r.total ?? 0), 0);
  const correct = results.reduce((sum, r) => sum + (r.correct ?? 0), 0);

  const { data: projectRows } = projectRes;
  const projects = (projectRows ?? []) as { id: string; status: string; stage_id: string; user_id: string; submitted_at: string | null }[];

  const students = profiles.filter((p) => p.role !== "admin");
  const rows = enrollments.map((enrollment) => {
    const profile = profiles.find((p) => p.id === enrollment.user_id);
    const track = tracks.find((t) => t.id === enrollment.track_id);
    const stage = stages.find((s) => s.id === enrollment.current_stage_id);
    const mine = tasks.filter((t) => t.enrollment_id === enrollment.id);
    const done = mine.filter((t) => t.status === "done");
    const last = done.map((t) => t.done_at).filter(Boolean).sort().pop() ?? null;
    const stageDone = projects.some((p) => p.user_id === enrollment.user_id && p.status === "approved");
    return {
      id: enrollment.id,
      name: profile?.name || profile?.email || "طالب",
      track: track?.name_ar ?? "—",
      stage: stage ? `المرحلة ${ar(stage.ord)}: ${stage.name_ar}` : "لسه مبدأش",
      doneCount: done.length,
      last,
      stageDone,
    };
  });

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">نظرة عامة</h1>
        <p className="page-sub">الطلبة · المسارات · آخر نشاط</p>
      </div>

      <div className="adm-ov">
        <div className="me-stat">
          <span className="me-stat__num">{students.length ? ar(students.length) : "لسه"}</span>
          <span className="me-stat__label">طالب مسجل</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{enrollments.length ? ar(enrollments.length) : "لسه"}</span>
          <span className="me-stat__label">مسار مفتوح</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{projects.filter((p) => p.status === "approved").length ? ar(projects.filter((p) => p.status === "approved").length) : "لسه"}</span>
          <span className="me-stat__label">مشروع مقبول</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{answered ? `٪${ar(Math.round((correct / answered) * 100))}` : "—"}</span>
          <span className="me-stat__label">أسئلة صح</span>
        </div>
      </div>

      <section className="me-card">
        <div className="me-card__head">
          <h2 className="me-card__title">الطلبة</h2>
          <span className="pill pill--sm">{countAr(rows.length, nouns.student ?? nouns.lesson)}</span>
        </div>
        {rows.length ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>الطالب</th>
                <th>المسار</th>
                <th>واصل فين</th>
                <th>دروس خلصها</th>
                <th>آخر نشاط</th>
                <th>خلّص</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.track}</td>
                  <td>{row.stage}</td>
                  <td>{row.doneCount ? ar(row.doneCount) : "لسه"}</td>
                  <td>{row.last ? new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" }).format(new Date(row.last)) : "—"}</td>
                  <td>{row.stageDone ? "خلص" : "لسه"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="me-empty">مفيش طلبة مسجلين لسه.</p>
        )}
      </section>

      <p className="me-empty">
        عدد الزوار مش موجود في الداتا — مفيش جدول زيارات. <Link href="/admin/tracks">المسارات</Link> · <Link href="/admin/sources">المصادر</Link>
      </p>
    </div>
  );
}
