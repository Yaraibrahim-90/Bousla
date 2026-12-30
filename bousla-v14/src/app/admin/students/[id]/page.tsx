import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/data";
import { ar, countAr, dateLabel, minutesLabel, nouns } from "@/lib/format";

const DAY_MS = 24 * 60 * 60 * 1000;

const PROJECT_LABELS: Record<string, string> = {
  pending: "مستني مراجعة",
  approved: "اتقبل",
  changes: "محتاج تعديل",
  rejected: "مرفوض",
};

export default async function AdminStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, name, email, role, created_at")
    .eq("id", id)
    .maybeSingle();
  const student = profileRow as { id: string; name: string | null; email: string | null; role: string; created_at: string | null } | null;
  if (!student) notFound();

  const { data: enrollRows } = await supabase
    .from("enrollments")
    .select("id, track_id, current_stage_id, started_at")
    .eq("user_id", id);
  const enrollments = (enrollRows ?? []) as { id: string; track_id: string; current_stage_id: string | null; started_at: string | null }[];
  const enrollment = enrollments[0] ?? null;

  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar, slug");
  const tracks = (trackRows ?? []) as { id: string; name_ar: string; slug: string }[];
  const track = tracks.find((t) => t.id === enrollment?.track_id) ?? null;

  const { data: stageRows } = await supabase
    .from("stages")
    .select("id, ord, name_ar, track_id, est_minutes")
    .order("ord", { ascending: true });
  const stages = ((stageRows ?? []) as { id: string; ord: number; name_ar: string; track_id: string; est_minutes: number | null }[]).filter(
    (s) => s.track_id === enrollment?.track_id,
  );

  const { data: progressRows } = await supabase
    .from("stage_progress")
    .select("stage_id, status, updated_at")
    .eq("enrollment_id", enrollment?.id ?? "00000000-0000-0000-0000-000000000000");
  const progress = (progressRows ?? []) as { stage_id: string; status: string; updated_at: string | null }[];

  const { data: taskRows } = await supabase
    .from("day_tasks")
    .select("id, status, done_at")
    .eq("enrollment_id", enrollment?.id ?? "00000000-0000-0000-0000-000000000000")
    .limit(2000);
  const tasks = (taskRows ?? []) as { id: string; status: string; done_at: string | null }[];
  const doneTasks = tasks.filter((t) => t.status === "done");
  const lastDone = doneTasks.map((t) => t.done_at).filter(Boolean).sort().pop() ?? null;
  const lastActivity = lastDone ?? student.created_at;
  const idleDays = lastActivity ? Math.floor((Date.now() - new Date(lastActivity).getTime()) / DAY_MS) : null;

  const { data: projectRows } = await supabase
    .from("projects")
    .select("id, stage_id, status, file_url, note, submitted_at, review_note")
    .eq("user_id", id)
    .order("submitted_at", { ascending: false });
  const projects = (projectRows ?? []) as {
    id: string;
    stage_id: string;
    status: string;
    file_url: string | null;
    note: string | null;
    submitted_at: string | null;
    review_note: string | null;
  }[];

  const doneStages = stages.filter((s) => progress.some((p) => p.stage_id === s.id && p.status === "done")).length;
  const state =
    !enrollment
      ? { label: "لسه مختارش مسار", cls: "idle" }
      : doneStages === stages.length && stages.length
        ? { label: "خلص المسار", cls: "done" }
        : idleDays !== null && idleDays >= 7
          ? { label: "واقف", cls: "idle" }
          : { label: "نشط", cls: "active" };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{student.name || student.email || "طالب"}</h1>
        <p className="page-sub">
          {[
            track ? track.name_ar : null,
            student.email,
            student.created_at ? `انضم ${dateLabel(student.created_at)}` : null,
            idleDays === null ? null : idleDays === 0 ? "آخر نشاط النهاردة" : `آخر نشاط من ${countAr(idleDays, nouns.day)}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="adm-filters">
        <Link className="adm-chip" href="/admin/students">
          رجوع للطلاب
        </Link>
        <span className={`adm-pill adm-pill--${state.cls}`} style={{ marginInlineStart: "auto" }}>
          {state.label}
        </span>
      </div>

      {!enrollment ? (
        <p className="me-empty">الطالب دا مسجل بس لسه مختارش مسار، فمفيش مراحل ولا مشاريع.</p>
      ) : (
        <>
          <div className="adm-ov">
            <div className="me-stat">
              <span className="me-stat__num">{doneStages && stages.length ? `${ar(doneStages)}/${ar(stages.length)}` : "لسه"}</span>
              <span className="me-stat__label">مراحل خلصها</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{doneTasks.length ? ar(doneTasks.length) : "لسه"}</span>
              <span className="me-stat__label">دروس خلصها</span>
            </div>
            <div className="me-stat">
              <span className="me-stat__num">{projects.length ? ar(projects.length) : "لسه"}</span>
              <span className="me-stat__label">مشاريع سلمها</span>
            </div>
          </div>

          <div className="adm adm--stats">
            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">مراحله</h2>
              </div>
              <div className="adm-list">
                {stages.map((stage) => {
                  const row = progress.find((p) => p.stage_id === stage.id);
                  const state2 = row?.status === "done" ? "done" : row ? "review" : "idle";
                  return (
                    <div className="adm-row" key={stage.id}>
                      <span className="adm-row__num">{ar(stage.ord)}</span>
                      <div className="adm-row__body">
                        <div className="adm-row__title">{stage.name_ar}</div>
                        <div className="adm-row__meta">
                          {stage.est_minutes ? minutesLabel(stage.est_minutes) : "من غير وقت محدد"}
                          {row?.updated_at ? ` · آخر حركة ${dateLabel(row.updated_at)}` : ""}
                        </div>
                      </div>
                      <span className={`adm-pill adm-pill--${state2}`}>
                        {state2 === "done" ? "خلصها" : state2 === "review" ? "شغال فيها" : "لسه"}
                      </span>
                    </div>
                  );
                })}
                {stages.length ? null : <p className="me-empty">المسار دا مفيهوش مراحل لسه.</p>}
              </div>
            </section>

            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">مشاريعه</h2>
              </div>
              {projects.length ? (
                <div className="adm-list">
                  {projects.map((project) => {
                    const stage = stages.find((s) => s.id === project.stage_id);
                    return (
                      <div className="adm-row" key={project.id}>
                        <div className="adm-row__body">
                          <div className="adm-row__title">{stage ? `المرحلة ${ar(stage.ord)}: ${stage.name_ar}` : "مرحلة مش معروفة"}</div>
                          <div className="adm-row__meta">
                            {project.submitted_at ? `اتسلم ${dateLabel(project.submitted_at)}` : ""}
                            {project.review_note ? ` · ${project.review_note}` : ""}
                          </div>
                        </div>
                        <span className={`adm-pill adm-pill--${project.status === "pending" ? "review" : project.status === "approved" ? "done" : "idle"}`}>
                          {PROJECT_LABELS[project.status] ?? project.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="me-empty">لسه مسلّمش مشروع.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
