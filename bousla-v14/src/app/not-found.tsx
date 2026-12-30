import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page" style={{ textAlign: "center", paddingTop: 48 }}>
      <h1 className="page-title">الصفحة مش موجودة</h1>
      <p className="page-sub">يمكن اللينك قديم، أو الصفحة اتغيرت بعد ما اتظبطت خطتك.</p>

      <div className="adm-filters" style={{ justifyContent: "center", marginTop: 18 }}>
        <Link className="btn btn--primary" href="/app">
          النهاردة
        </Link>
        <Link className="btn" href="/app/me">
          مساري
        </Link>
        <Link className="btn" href="/app/profile">
          ملفي
        </Link>
      </div>

      <p className="me-empty" style={{ marginTop: 18 }}>
        لو اللينك جالك من حد تاني، ارجع للصفحة الرئيسية وابدأ من هناك.
      </p>
    </div>
  );
}
