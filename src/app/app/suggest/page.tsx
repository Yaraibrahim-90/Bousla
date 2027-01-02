import Link from "next/link";
import { requireUser } from "@/lib/data";
import { suggestFieldAction, suggestSourceAction } from "@/app/actions/suggest";

export default async function SuggestPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string; kind?: string; stage?: string }>;
}) {
  const { sent, error, kind, stage } = await searchParams;
  const isSource = kind === "source";
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("field_suggestions")
    .select("id, name_ar, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const mine = (data ?? []) as { id: string; name_ar: string; status: string; created_at: string }[];

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">{isSource ? "اقترح مصدر" : "اقترح مجال"}</h1>
        <p className="page-sub">
          {isSource ? "مش لاقي مصدر كويس للمرحلة؟ اكتبه واحنا نشوفه." : "لو مجالك مش موجود، اكتبه واحنا نضيفه بمسار كامل."}
        </p>
      </div>

      {sent ? <div className="notice-strip">وصلنا اقتراحك — هنراجعه ونضيفه لو مناسب.</div> : null}
      {error ? (
        <div className="form-error">{isSource ? "اكتب اسم المصدر الأول، ولو المشكلة كمّلت جرّب تاني بعد شوية." : "اكتب اسم المجال الأول."}</div>
      ) : null}

      <form action={isSource ? suggestSourceAction : suggestFieldAction} className="stack" style={{ marginTop: 12, maxWidth: 520 }}>
        {isSource ? <input type="hidden" name="stageId" value={stage ?? ""} /> : null}
        <div>
          <label className="label" htmlFor="name">
            {isSource ? "اسم المصدر أو اللينك" : "اسم المجال"}
          </label>
          <input
            className="input"
            id="name"
            name="name"
            placeholder={isSource ? "مثال: كورس يوتيوب لكابيتال ٢، أو لينك الكتاب" : "مثال: تحليل بيانات، تصميم، محاسبة"}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="note">
            حاجة تحبي تضيفيها؟ (اختياري)
          </label>
          <textarea className="input" id="note" name="note" rows={3} placeholder="إيه اللي محتاجه في المجال ده؟" />
        </div>
        <button className="btn btn--primary" type="submit">
          ابعت الاقتراح
        </button>
      </form>

      <section className="trk-card" style={{ marginTop: 18 }}>
        <h2 className="trk-card__label">اقتراحاتك</h2>
        {mine.length ? (
          mine.map((row) => (
            <div className="me-feed__row" key={row.id}>
              <span className="me-feed__title">{row.name_ar}</span>
              <span className="pill pill--sm">
                {row.status === "approved" ? "اتضاف" : row.status === "rejected" ? "مش دلوقتي" : "مستني"}
              </span>
            </div>
          ))
        ) : (
          <p className="me-empty">لسه مبعتش اقتراح.</p>
        )}
        <Link className="btn btn--sm" style={{ marginTop: 10 }} href="/app/tracks">
          رجوع للمسارات
        </Link>
      </section>
    </>
  );
}
