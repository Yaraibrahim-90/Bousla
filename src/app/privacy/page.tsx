import Link from "next/link";

export const metadata = { title: "سياسة الخصوصية · بوصلـة" };

export default function PrivacyPage() {
  return (
    <div className="page" style={{ maxWidth: 760, margin: "0 auto" }}>
      <div className="page-head">
        <h1 className="page-title">سياسة الخصوصية</h1>
        <p className="page-sub">بوصلـة</p>
      </div>

      <ul className="me-card" style={{ padding: 18, lineHeight: 2 }}>
        <li>
          بنجمع: الاسم، الإيميل، تقدّمك (المراحل والدروس اللي خلصتيها)، إجاباتك على أسئلة المراحل، المشاريع اللي بتسلّميها،
          وعدد مرات فتح التطبيق بمعرّف عشوائي مش بمعرّف شخصي.
        </li>
        <li>بنستخدمها عشان تشوفي تقدّمك، ونصحّح الأسئلة والمشاريع، ونحسّن المسارات، ونبعتلك إشعارات عن حسابك.</li>
        <li>مفيش دفع ولا بيانات كارت في التطبيق.</li>
        <li>مش بنبيع بياناتك ولا بنشاركها لأغراض تسويق.</li>
        <li>البيانات محفوظة عند Supabase (استضافة قاعدة البيانات)، والوصول ليها من التطبيق بس.</li>
        <li>تقدر تطلب مسح حسابك وبياناتك في أي وقت، وهنمسحها خلال ٣٠ يوم.</li>
        <li>أي سؤال: من جوه التطبيق أو على إيميل الفريق.</li>
      </ul>

      <div className="adm-filters" style={{ marginTop: 14 }}>
        <Link className="adm-chip" href="/terms">
          شروط الاستخدام
        </Link>
        <Link className="adm-chip" href="/signup">
          رجوع للتسجيل
        </Link>
      </div>
    </div>
  );
}
