import { notFound, redirect } from "next/navigation";
import { BackButton } from "@/components/ui";
import DayChecklist from "@/components/DayChecklist";
import { getStage } from "@/lib/catalog";
import { loadStageData, planFor } from "@/lib/plan-data";
import Bidi from "@/components/Bidi";

export default async function DayPage({ params }: { params: Promise<{ field: string; stage: string; n: string }> }) {
  const { field, stage, n } = await params;
  const st = await getStage(field, Number(stage));
  if (!st) notFound();
  const { sources, plan } = await loadStageData(st.id);
  if (!sources.length) redirect(`/path/${field}/${stage}/sources`);
  if (!plan) redirect(`/path/${field}/${stage}/tune`);
  const days = planFor(sources, plan);
  const day = days[Number(n) - 1];
  if (!day) notFound();
  return (
    <>
      <BackButton href={`/path/${field}/${stage}/plan`} />
      <p className="muted" style={{ margin: 0 }}>يوم {day.n} من {days.length} · حوالي {day.minutes} دقيقة</p>
      <h1 style={{ fontSize: 26 }}><Bidi text={st.name} /></h1>
      {day.tasks.length ? <DayChecklist keyPrefix={st.id} rows={day.tasks} tuneHref={`/path/${field}/${stage}/adjust`} /> : <div className="card card-dashed">مفيش مهام النهاردة. يوم راحة.</div>}
    </>
  );
}
