import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitForm } from "@/components/SubmitForm";
import { ProjectIdeas } from "@/components/ProjectIdeas";
import { getActiveEnrollment, getStageById, getStageProjects, getStageTasks, getStages, getTrackById, requireUser } from "@/lib/data";
import { ar, countAr, dateLabel, nouns, PROJECT_STATUS_LABEL } from "@/lib/format";

export default async function SubmitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ choose_error?: string }>;
}) {
  const { id } = await params;
  const { choose_error: chooseError } = await searchParams;
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, id);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const stages = track ? await getStages(supabase, track.id) : [];
  const projects = await getStageProjects(supabase, user.id, stage.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);
  const tasks = enrollment ? await getStageTasks(supabase, enrollment.id, stage.id) : [];
  const pending = projects.find((p) => p.status === "pending");
  const nextStage = stages.find((s) => s.ord === stage.ord + 1);

  const briefLines = (stage.project_brief_ar ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const criteria = stage.project_criteria ?? [];
  const ideas = (Array.isArray((stage as unknown as { project_ideas?: unknown }).project_ideas)
    ? ((stage as unknown as { project_ideas: { title: string; requirement?: string; steps: string[] }[] }).project_ideas)
    : []) as { title: string; requirement?: string; steps: string[] }[];
  const { data: choiceRow } = await supabase
    .from("project_choices")
    .select("idea_index")
    .eq("user_id", user.id)
    .eq("stage_id", stage.id)
    .maybeSingle();
  const chosenIndex = typeof (choiceRow as { idea_index?: number } | null)?.idea_index === "number"
    ? (choiceRow as { idea_index: number }).idea_index
    : null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مشروع المرحلة {ar(stage.ord)}</h1>
        <p className="page-sub">
          {[track?.name_ar, stage.name_ar, nextStage ? `آخر خطوة قبل المرحلة ${ar(nextStage.ord)}` : ""]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <div className="sub-stack">
        {chooseError ? <div className="form-error">مقدرناش نحفظ اختيارك، جرّب تاني.</div> : null}
        {criteria.length ? (
          <section className="trk-card">
            <h2 className="trk-card__label">هيتقيّم على</h2>
            <div className="sub-list">
              {criteria.map((line, index) => (
                <div className="sub-list__row" key={line}>
                  <span className="sub-list__num">{ar(index + 1)}</span>
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {ideas.length ? (
          <ProjectIdeas ideas={ideas} stageId={stage.id} chosenIndex={chosenIndex} fallbackRequirement={briefLines} />
        ) : null}

        <section className="trk-card">
          <h2 className="trk-card__label">سلّم شغلك</h2>
          {pending ? (
            <div className="sub-done">
              <span className="pill pill--teal">{PROJECT_STATUS_LABEL[pending.status] ?? pending.status}</span>
              <p className="trk-card__meta">
                {`سلّمت ${dateLabel(pending.submitted_at)}، ومستني المراجعة.`}
              </p>
              <Link className="btn btn--primary" href={`/app/stage/${stage.id}/status`}>
                تفاصيل التسليم
              </Link>
              <Link className="btn" href={`/app/stage/${stage.id}`}>
                رجوع للمرحلة
              </Link>
            </div>
          ) : (
            <>
              <SubmitForm stageId={stage.id} />
              <p className="quiz-back">
                <Link href={`/app/stage/${stage.id}`}>رجوع للمرحلة</Link>
              </p>
            </>
          )}
        </section>

        {tasks.length ? (
          <p className="sub-foot">
            {`${ar(tasks.filter((t) => t.status === "done").length)} من ${countAr(tasks.length, nouns.lesson)} خلصت في المرحلة دي.`}
          </p>
        ) : null}
      </div>
    </div>
  );
}
