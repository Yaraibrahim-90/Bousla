import Link from "next/link";
import { ar, countAr, dateLabel, nouns, PROJECT_STATUS_LABEL } from "@/lib/format";
import { getActiveEnrollment, getStages, getTrackById, requireUser } from "@/lib/data";

export default async function MyProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track: trackFilter } = await searchParams;
  const { supabase, user } = await requireUser();
  const enrollment = await getActiveEnrollment(supabase, user.id);
  const stages = enrollment ? await getStages(supabase, enrollment.track_id) : [];
  const track = enrollment ? await getTrackById(supabase, enrollment.track_id) : null;

  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("submitted_at", { ascending: false });
  const projects = (data ?? []) as {
    id: string;
    stage_id: string;
    status: "pending" | "approved" | "rejected";
    submitted_at: string;
    note: string | null;
  }[];
  const stageName = new Map(stages.map((s) => [s.id, s]));
  const shown = trackFilter ? projects.filter((project) => stageName.has(project.stage_id)) : projects;
  const counts = {
    approved: projects.filter((p) => p.status === "approved").length,
    pending: projects.filter((p) => p.status === "pending").length,
    rejected: projects.filter((p) => p.status === "rejected").length,
  };

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">مشاريعي</h1>
        <p className="page-sub">
          {projects.length
            ? `${countAr(projects.length, { one: "مشروع", two: "مشروعين", few: "مشاريع", many: "مشروع" })}${track ? ` · ${track.name_ar}` : ""}`
            : "لسه مبعتش مشروع"}
        </p>
      </div>

      {projects.length ? (
        <div className="sub-stack">
          <section className="trk-card">
            <div className="adm-filters">
              <span className="pill pill--teal">اتقبل: {ar(counts.approved)}</span>
              <span className="pill">مستني المراجعة: {ar(counts.pending)}</span>
              <span className="pill pill--peach">محتاج تعديل: {ar(counts.rejected)}</span>
            </div>
          </section>

          {shown.map((project) => {
            const stage = stageName.get(project.stage_id);
            return (
              <section key={project.id} className="trk-card">
                <div className="lng-panel__head">
                  <h2 className="trk-card__label">
                    {stage ? `المرحلة ${ar(stage.ord)}: ${stage.name_ar}` : "مشروع مرحلة"}
                  </h2>
                  <span className={`pill${project.status === "approved" ? " pill--teal" : project.status === "rejected" ? " pill--peach" : ""}`}>
                    {PROJECT_STATUS_LABEL[project.status]}
                  </span>
                </div>
                <p className="trk-card__meta">اتسلّم {dateLabel(project.submitted_at)}</p>
                {project.note ? <p className="trk-card__body">{project.note}</p> : null}
                <Link className="btn btn--sm" style={{ marginTop: 8 }} href={`/app/stage/${project.stage_id}/status`}>
                  تفاصيل التسليم
                </Link>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش مشاريع لسه</p>
          <p className="empty-box__body">أول ما تسلّم مشروع مرحلة، هتلاقيه هنا بحالته وملاحظات المراجع.</p>
        </div>
      )}
    </>
  );
}
