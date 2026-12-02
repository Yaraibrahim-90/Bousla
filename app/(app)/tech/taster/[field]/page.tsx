import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import Bidi from "@/components/Bidi";
import { getField } from "@/lib/catalog";
import { startTaster } from "../../actions";

export default async function Taster({ params }: { params: Promise<{ field: string }> }) {
  const { field } = await params;
  const r = await getField(field);
  if (!r || !r.field.published || !r.stages.length) notFound();
  const s = r.stages[0];
  const go = startTaster.bind(null, field);
  const box = { padding: "12px 14px", borderRadius: 16 } as const;
  return (
    <>
      <BackButton href="/tech/results" />
      <h1 style={{ fontSize: 26 }}>تجربة 3 أيام</h1>
      <p className="muted" style={{ margin: 0 }}><Bidi text={r.field.title} /></p>
      <div className="card" style={box}><b>هتجرّب أول مرحلة: </b><Bidi text={s.name} />{s.why ? <p style={{ margin: "6px 0 0", fontSize: 14 }}>{s.why}</p> : null}{s.can_do ? <p style={{ margin: "6px 0 0", fontSize: 14 }}><b>هتقدر:</b> {s.can_do}</p> : null}</div>
      <div className="card card-info" style={{ ...box, fontSize: 14, lineHeight: 1.8 }}>
        1. اختار مصدر واحد قصير من المرحلة.<br />
        2. حدد 3 أيام وحوالي ساعة في اليوم، ونطلّعلك الخطة.<br />
        3. بعد التجربة هنسألك سؤال واحد: حبيته ولا لأ؟
      </div>
      <div className="card card-dashed" style={{ ...box, fontSize: 13 }}>اللي بتذاكره في التجربة بيتحسب لو كمّلت. ولو غيّرت رأيك، مفيش حاجة بتضيع.</div>
      <div className="spacer" />
      <form action={go}><button className="btn" type="submit">ابدأ التجربة</button></form>
    </>
  );
}
