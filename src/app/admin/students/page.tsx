import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

type Student = { id: string; name: string | null; email: string | null; role: string; created_at: string | null };

const DAY_MS = 24 * 60 * 60 * 1000;

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = "", status = "all" } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: profileRows } = await supabase.from("profiles").select("id, name, email, role, created_at");
  const profiles = (profileRows ?? []) as Student[];
  const { data: enrollRows } = await supabase.from("enrollments").select("id, user_id, track_id, current_stage_id");
  const enrollments = (enrollRows ?? []) as { id: string; user_id: string; track_id: string; current_stage_id: string | null }[];
  const { data: stageRows } = await supabase.from("stages").select("id, ord, name_ar, track_id");
  const stages = (stageRows ?? []) as { id: string; ord: number; name_ar: string; track_id: string }[];
  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar");
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];
  const { data: taskRows } = await supabase.from("day_tasks").select("enrollment_id, status, done_at").limit(4000);
  const tasks = (taskRows ?? []) as { enrollment_id: string; status: string; done_at: string | null }[];
  const { data: projectRows } = await supabase.from("projects").select("user_id, status");
  const projects = (projectRows ?? []) as { user_id: string; status: string }[];

  const now = Date.now();
  const rows = profiles
    .filter((p) => p.role !== "admin")
    .map((student) => {
      const enrollment = enrollments.find((e) => e.user_id === student.id);
      const track = tracks.find((t) => t.id === enrollment?.track_id);
      const stage = stages.find((s) => s.id === enrollment?.current_stage_id);
      const mine = tasks.filter((t) => t.enrollment_id === enrollment?.id);
      const lastDone = mine.map((t) => t.done_at).filter(Boolean).sort().pop() ?? null;
      const lastActivity = lastDone ?? student.created_at;
      const idleDays = lastActivity ? Math.floor((now - new Date(lastActivity).getTime()) / DAY_MS) : null;
      const trackStages = stages.filter((s) => s.track_id === enrollment?.track_id);
      const finished = Boolean(enrollment && trackStages.length && stage && stage.ord >= Math.max(...trackStages.map((s) => s.ord)));
      const pendingReview = projects.some((p) => p.user_id === student.id && p.status === "submitted");
      const kind = finished ? "done" : pendingReview ? "review" : idleDays !== null && idleDays >= 7 ? "idle" : "active";
      return { student, enrollment, track, stage, lastActivity, idleDays, kind };
    });

  const counts = {
    all: rows.length,
    active: rows.filter((r) => r.kind === "active").length,
    idle: rows.filter((r) => r.kind === "idle").length,
    done: rows.filter((r) => r.kind === "done").length,
  };
  const statusLabels: Record<string, string> = { active: "نشط", idle: "واقف", done: "خلص" };

  const needle = q.trim().toLowerCase();
  const visible = rows
    .filter((row) => (status === "all" ? true : row.kind === status))
    .filter((row) =>
      needle
        ? (row.student.name ?? "").toLowerCase().includes(needle) ||
          (row.student.email ?? "").toLowerCase().includes(needle)
        : true,
    )
    .sort((a, b) => (a.student.name ?? "").localeCompare(b.student.name ?? "", "ar"));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الطلاب</h1>
        <p className="page-sub">
          {[
            countAr(counts.all, nouns.student),
            counts.active ? `${ar(counts.active)} نشط` : null,
            counts.idle ? `${ar(counts.idle)} واقف` : null,
            counts.done ? `${ar(counts.done)} خلصوا` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <form className="adm-filters" method="get">
        <input className="adm-search" name="q" defaultValue={q} placeholder="دور على طالب بالاسم أو الإيميل…" />
        <Link className={`adm-chip${status === "all" ? " adm-chip--on" : ""}`} href={`/admin/students${needle ? `?q=${encodeURIComponent(q)}` : ""}`}>
          الكل {ar(counts.all)}
        </Link>
        <Link
          className={`adm-chip${status === "active" ? " adm-chip--on adm-chip--teal" : ""}`}
          href={`/admin/students?status=active${needle ? `&q=${encodeURIComponent(q)}` : ""}`}
        >
          نشط{counts.active ? ` ${ar(counts.active)}` : ""}
        </Link>
        <Link
          className={`adm-chip${status === "idle" ? " adm-chip--on" : ""}`}
          href={`/admin/students?status=idle${needle ? `&q=${encodeURIComponent(q)}` : ""}`}
        >
          واقف{counts.idle ? ` ${ar(counts.idle)}` : ""}
        </Link>
        <Link
          className={`adm-chip${status === "done" ? " adm-chip--on" : ""}`}
          href={`/admin/students?status=done${needle ? `&q=${encodeURIComponent(q)}` : ""}`}
        >
          خلص{counts.done ? ` ${ar(counts.done)}` : ""}
        </Link>
      </form>

      {visible.length ? (
        <div className="adm-list">
          {visible.map((row) => (
            <Link className="adm-row" key={row.student.id} href={`/admin/students/${row.student.id}`}>
              <span className={`adm-ava adm-ava--${row.kind}`}>{(row.student.name ?? "ط").slice(0, 1)}</span>
              <div className="adm-row__body">
                <div className="adm-row__title">{row.student.name || "طالب"}</div>
                <div className="adm-row__meta">
                  {row.track && row.stage
                    ? `${row.track.name_ar} · المرحلة ${ar(row.stage.ord)}: ${row.stage.name_ar}`
                    : row.student.email || "لسه مختارش مسار"}
                  {row.idleDays === null
                    ? ""
                    : row.idleDays === 0
                      ? " · آخر نشاط النهاردة"
                      : ` · آخر نشاط ${countAr(row.idleDays, nouns.day)}`}
                </div>
              </div>
              <span className={`adm-pill adm-pill--${row.kind}`}>{statusLabels[row.kind]}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="me-empty">{needle ? "مفيش طالب بالاسم دا." : "مفيش طلبة في الحالة دي."}</p>
      )}

      <p className="me-empty">
        «واقف» يعني مفتحش التطبيق ٧ أيام. دوس على الطالب تشوف كل مراحله ومشاريعه.
      </p>
    </div>
  );
}
