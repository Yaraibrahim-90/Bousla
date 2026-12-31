import Link from "next/link";
import { createGroupAction } from "@/app/actions/community";
import { requireUser } from "@/lib/data";

export default async function NewGroupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await requireUser();

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مجموعة جديدة</h1>
        <p className="page-sub">مجموعة صغيرة تمشي مع بعض على نفس المسار</p>
      </div>

      {error ? <div className="notice-strip">مش اتعملت: {decodeURIComponent(error)}</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">المجموعة بتعمل إيه</h2>
            <ul className="adm-checklist">
              <li>بوستات بين الأعضاء في مكان واحد.</li>
              <li>كل واحد شايف مين معاه في المجموعة.</li>
              <li>اللي مش عضو ميشوفش البوستات.</li>
            </ul>
          </section>
        </div>

        <div className="stg">
          <form action={createGroupAction} className="me-card">
            <label className="adm-form__row">
              <span>اسم المجموعة</span>
              <input className="input" name="name_ar" required placeholder="مجموعة البايثون" />
            </label>
            <label className="adm-form__row">
              <span>عن إيه؟</span>
              <textarea className="input" name="about_ar" rows={3} placeholder="بنذاكر بايثون مع بعض كل يوم بالليل" />
            </label>
            <div className="adm-form__actions">
              <button className="btn btn--primary" type="submit">
                اعمل المجموعة
              </button>
              <Link className="btn" href="/app/community?tab=groups">
                رجوع
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
