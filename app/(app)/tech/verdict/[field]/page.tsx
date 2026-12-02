import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import Bidi from "@/components/Bidi";
import { getField } from "@/lib/catalog";
import { setVerdict } from "../../actions";

export default async function Verdict({ params }: { params: Promise<{ field: string }> }) {
  const { field } = await params;
  const r = await getField(field);
  if (!r) notFound();
  const opt = (v: string, t: string, s: string, on = false) => (
    <form key={v} action={setVerdict.bind(null, field, v)}>
      <button type="submit" className={on ? "card card-selected" : "card"} style={{ width: "100%", textAlign: "start", display: "flex", flexDirection: "column", gap: 2, borderRadius: 18, padding: "14px 16px", cursor: "pointer", fontFamily: "inherit" }}>
        <b style={{ fontSize: 17 }}>{t}</b><span className="muted" style={{ fontSize: 13 }}>{s}</span>
      </button>
    </form>
  );
  return (
    <>
      <BackButton href="/home" />
      <h1 style={{ fontSize: 24 }}>حبيت الشغل ده؟</h1>
      <p className="muted" style={{ margin: 0 }}><Bidi text={r.field.title} /> · خلّصت التجربة</p>
      {opt("continue", "أيوه، كمّل", "نفتحلك المسار كامل بخطة على وقتك", true)}
      {opt("another", "مش متأكد", "جرّب مجال تاني من ترشيحاتك")}
      {opt("notfit", "لأ مش لايق عليا", "نرجعلك الأسئلة ونعدّل الترشيح")}
    </>
  );
}
