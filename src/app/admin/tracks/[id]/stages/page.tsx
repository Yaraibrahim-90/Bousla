import Link from "next/link";
import { copyTrackAction } from "@/app/actions/admin";
import { notFound } from "next/navigation";
import { requireAdmin, getStages, getTrackStats } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

export default async function AdminStagesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: trackRow } = await supabase.from("tracks").select("*").eq("id", id).maybeSingle();
  const track = trackRow as { id: string; name_ar: string; slug: string; is_published: boolean } | null;
  if (!track) notFound();

  const stages = await getStages(supabase, track.id);
  const stats = await getTrackStats(supabase, track.id);

  const { data: linkRows } = await supabase.from("stage_sources").select("stage_id, source_id");
  const links = (linkRows ?? []) as { stage_id: string; source_id: string }[];

  const { data: quizRows } = await supabase.from("quiz_questions").select("stage_id");
  const quizzes = (quizRows ?? []) as { stage_id: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{track.name_ar}</h1>
        <p className="page-sub">
          {`${countAr(stages.length, nouns.stage)} · ${countAr(stats.sourceCount, nouns.source)} · ${countAr(Math.round(stats.minutes / 60), nouns.hour)}`}
        </p>
      </div>

      <div className="adm-bar">
        <Link className="btn btn--primary btn--sm" href={`/admin/tracks/${track.id}`}>+ مرحلة جديدة</Link>
        <Link className="btn btn--sm" href={stages[0] ? `/admin/stages/${stages[0].id}/preview` : `/admin/tracks/${track.id}`}>معاينة كطالب</Link>
        <form action={copyTrackAction}>
          <input type="hidden" name="track_id" value={track.id} />
          <button className="btn btn--sm" type="submit">نسخ المسار</button>
        </form>
        <span className={`pill${track.is_published ? " pill--teal" : " pill--dashed"}`}>
          {track.is_published ? "منشور" : "مسودة"}
        </span>
      </div>

      <div className="adm-list">
        {stages.map((stage) => {
          const stageSources = links.filter((l) => l.stage_id === stage.id).length;
          const stageQuiz = quizzes.filter((q) => q.stage_id === stage.id).length;
          return (
            <div className="adm-row" key={stage.id}>
              <span className="adm-row__num">{ar(stage.ord)}</span>
              <div className="adm-row__copy">
                <h2 className="adm-row__title">{stage.name_ar}</h2>
                {stage.outcome_ar ? <p className="adm-row__meta">{stage.outcome_ar}</p> : null}
              </div>
              <div className="adm-row__actions">
                <span className="pill pill--sm">{stageSources ? countAr(stageSources, nouns.source) : "مفيش مصادر"}</span>
                <span className={`pill pill--sm${stage.project_brief_ar ? " pill--teal" : ""}`}>
                  {stage.project_brief_ar ? "مشروع ✓" : "مشروع !"}
                </span>
                <span className={`pill pill--sm${stageQuiz ? " pill--teal" : ""}`}>
                  {stageQuiz ? "كويز ✓" : "كويز !"}
                </span>
                <Link className="btn btn--sm" href={`/admin/tracks/${track.id}`}>تعديل</Link>
              </div>
            </div>
          );
        })}
        {stages.length === 0 ? <p className="me-empty">المسار دا لسه من غير مراحل.</p> : null}
      </div>

      <p className="me-empty">
        المرحلة المسودة مش بتظهر للطلاب، واللي بعدها مقفولة لحد ما تنشرها. — مصادر المرحلة بتتدار من{" "}
        <Link href="/admin/sources">المصادر</Link>.
      </p>
    </div>
  );
}
