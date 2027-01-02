import Link from "next/link";
import { createTrackAction } from "@/app/actions/admin";
import { getFields, requireAdmin } from "@/lib/data";
import { ar } from "@/lib/format";

export default async function NewTrackPage() {
  const { supabase } = await requireAdmin();
  const fields = await getFields(supabase);
  const { count } = await supabase.from("tracks").select("id", { count: "exact", head: true });

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مسار جديد</h1>
        <p className="page-sub">الكتالوج · مسار لسه بيتعمل</p>
      </div>

      <div className="adm adm--stats">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">بعد ما تحفظ المسار</h2>
          </div>
          <ol className="adm-steps">
            {[
              "بتضيف المراحل واحدة واحدة من جوه المسار.",
              "لكل مرحلة: اسمها وليه اتعملت وبعدها هتوصل لإيه.",
              "ولكل مرحلة بتختار مصادرها من المكتبة.",
              "لما تخلص، تنشر المسار فيظهر للطلاب.",
            ].map((line, index) => (
              <li key={line}>
                <span className="adm-steps__num">{ar(index + 1)}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>

          <div className="me-card__head" style={{ marginTop: 14 }}>
            <h2 className="me-card__title">قبل ما تنشر</h2>
          </div>
          <ul className="adm-checklist">
            <li>كل مرحلة ليها مصدر افتراضي واحد على الأقل.</li>
            <li>كل لينك اتفتح واشتغل.</li>
            <li>المراحل مرتبة صح.</li>
          </ul>
          <p className="me-empty">
            المسار المسودة مش بيظهر في الكتالوج ولا للطلاب، وتقدر تفتحه وتفعّله وقت ما تحب.
          </p>
        </section>

        <section className="me-card">
          <form action={createTrackAction} className="adm-form">
            <div className="adm-form__grid">
              <label className="adm-form__row">
                <span>اسم المسار (عربي)</span>
                <input className="input" name="name_ar" required />
              </label>
              <label className="adm-form__row">
                <span>الاسم بالإنجليزي (بيستخدم في الرابط)</span>
                <input className="input" name="slug" dir="ltr" placeholder="data-analysis" />
              </label>
            </div>

            <label className="adm-form__row">
              <span>المجال</span>
              <select className="select" name="field_id" required>
                {fields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.name_ar}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-form__row">
              <span>وصف سطرين (بيظهر في الكتالوج)</span>
              <textarea className="input" name="summary_ar" rows={3} />
            </label>

            <label className="adm-form__row">
              <span>لون المسار</span>
              <div className="stg-days" style={{ alignItems: "center" }}>
                {["#f28c28", "#1e7a66", "#ffe2b8", "#f3e3c6", "#6b5b4b"].map((hex) => (
                  <label key={hex} className="adm-chip" style={{ cursor: "pointer", gap: 5 }}>
                    <input type="radio" name="color" value={hex} />
                    <span style={{ width: 12, height: 12, borderRadius: 3, background: hex, border: "1px solid #33200f", display: "inline-block" }} />
                    <span dir="ltr">{hex}</span>
                  </label>
                ))}
              </div>
            </label>

            <label className="adm-form__row">
              <span>صورة الغلاف (لينك)</span>
              <input className="input" name="cover_url" dir="ltr" placeholder="https://..." />
            </label>

            <label className="adm-form__row">
              <span>الترتيب في الكتالوج</span>
              <input className="input" name="sort" type="number" defaultValue={(count ?? 0) + 1} />
            </label>

            <div className="adm-form__actions">
              <button className="btn" type="submit" name="is_published" value="off">
                حفظ كمسودة
              </button>
              <button className="btn btn--primary" type="submit" name="is_published" value="on">
                حفظ وانشر
              </button>
            </div>
          </form>
          <p className="me-empty">
            اللون والغلاف بيتخزنوا مع المسار. الغلاف لينك صورة لحد ما نعمل رفع ملفات.
          </p>
        </section>
      </div>

      <div className="adm-filters" style={{ marginTop: 12 }}>
        <Link className="adm-chip" href="/admin/tracks">
          رجوع للمسارات
        </Link>
        <span className="adm-chip" style={{ marginInlineStart: "auto" }}>
          {count ? `${ar(count)} مسار في الكتالوج` : "أول مسار"}
        </span>
      </div>
    </div>
  );
}
