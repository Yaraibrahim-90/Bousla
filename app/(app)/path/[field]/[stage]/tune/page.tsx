import { notFound, redirect } from "next/navigation";
import { BackButton } from "@/components/ui";
import TuneForm from "@/components/TuneForm";
import { getStage } from "@/lib/catalog";
import { loadStageData } from "@/lib/plan-data";
import { totalMinutes } from "@/lib/pacing";

const KIND = { video: "فيديو", playlist: "بلاي ليست", website: "موقع", book: "كتاب" } as const;

export default async function Tune({ params }: { params: Promise<{ field: string; stage: string }> }) {
  const { field, stage } = await params;
  const st = await getStage(field, Number(stage));
  if (!st) notFound();
  const { sources, plan } = await loadStageData(st.id);
  if (!sources.length) redirect(`/path/${field}/${stage}/sources`);
  return (
    <>
      <BackButton href={`/path/${field}/${stage}/sources`} />
      <h1 style={{ fontSize: 26 }}>ظبّط المرحلة {stage}</h1>
      <TuneForm stageKey={st.id} planHref={`/path/${field}/${stage}/plan`} total={totalMinutes(sources)} picks={sources.map((s) => ({ kind: KIND[s.type], title: s.title }))} initial={plan} />
    </>
  );
}
