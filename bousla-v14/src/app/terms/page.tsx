import Link from "next/link";

export const metadata = { title: "شروط الاستخدام · بوصلـة" };

export default function TermsPage() {
  return (
    <div className="page" style={{ maxWidth: 760, margin: "0 auto" }}>
      <div className="page-head">
        <h1 className="page-title">شروط الاستخدام</h1>
        <p className="page-sub">بوصلـة</p>
      </div>

      <ol className="me-card" style={{ padding: 18, lineHeight: 2 }}>
        <li>بوصلـة منصة تعلّم: بتختاري مسار، بتدرسي من مصادر مختارة، وبتسلّمي مشروع في آخر كل مرحلة.</li>
        <li>الحساب شخصي. الاسم والإيميل لازم يكونوا صح، وكلمة السر متتشاركش، وأي استخدام من حسابك مسؤوليتك.</li>
        <li>مصادر التعلّم ملك أصحابها وإحنا بنوجّهك ليها؛ مش بنبيعها ولا بنعيد نشرها.</li>
        <li>المشاريع اللي بتسلّميها بتاعتك، وبنستخدمها لمراجعة شغلك وتحسين المسار.</li>
        <li>ممنوع تسليم شغل مش بتاعك، أو محاولة الوصول لبيانات أو حسابات حد تاني.</li>
        <li>بنقدر نوقف أي حساب يخالف الكلام دا، وبنبلّغ صاحبه بالسبب.</li>
        <li>المنصة ممكن تتغير أو تتوقف مؤقتًا للصيانة، وبنحاول نبلّغ قبلها.</li>
        <li>أي خلاف بيتحل بالقوانين المصرية.</li>
      </ol>

      <div className="adm-filters" style={{ marginTop: 14 }}>
        <Link className="adm-chip" href="/privacy">
          سياسة الخصوصية
        </Link>
        <Link className="adm-chip" href="/signup">
          رجوع للتسجيل
        </Link>
      </div>
    </div>
  );
}
