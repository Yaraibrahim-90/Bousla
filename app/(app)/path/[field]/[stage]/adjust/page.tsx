import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import AdjustActions from "@/components/AdjustActions";
import Bidi from "@/components/Bidi";
import { getStage } from "@/lib/catalog";

export default async function Adjust({ params }: { params: Promise<{ field: string; stage: string }> }) {
  const { field, stage } = await params;
  const st = await getStage(field, Number(stage));
  if (!st) notFound();
  const base = `/path/${field}/${stage}`;
  return (
    <>
      <div className="row"><BackButton href={`${base}/plan`} /><div style={{ display: "flex", flexDirection: "column" }}><h1 style={{ fontSize: 22 }}>تعديل الخطة</h1><span className="muted" style={{ fontSize: 13 }}><Bidi text={st.name} /></span></div></div>
      <AdjustActions stageKey={st.id} base={base} />
      <span className="muted" style={{ fontSize: 12 }}>الخطة مبنية على أيام بالترتيب مش على تواريخ، فلو فاتك يوم مفيش حاجة بتتأخر. كمّل من اليوم اللي وقفت عنده.</span>
    </>
  );
}
