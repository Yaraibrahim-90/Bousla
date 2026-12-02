import { Button, Mascot } from "@/components/ui";
import Link from "next/link";

const POINTS = ["تشخيص بيعرف مستواك الحقيقي", "مسار شخصي من مصادر مختارة", "أسئلة بعد كل جزء تتأكد إنك فهمت"];

export default function Welcome() {
  return (
    <main className="screen">
      <div className="screen-body" style={{ padding: "28px 24px", gap: 20 }}>
        <div className="row" style={{ gap: 10 }}>
          <Mascot size={36} />
          <span style={{ fontSize: 20, fontWeight: 800 }}>بوصلة</span>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <Mascot size={132} />
          <h1 style={{ fontSize: 36 }}>
            مش عارف تتعلم إيه؟<br />
            <span style={{ color: "var(--teal)" }}>هنرسملك الطريق.</span>
          </h1>
          <p className="muted" style={{ fontSize: 17, color: "var(--ink-soft)" }}>
            قول لنا إنت مين وعايز إيه، ونطلعلك مسار بوقتك وميزانيتك، ونمشي معاك خطوة خطوة.
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10, fontWeight: 700 }}>
            {POINTS.map((p) => (
              <li key={p} className="row" style={{ gap: 10 }}>
                <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--teal)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <Button href="/signup">ابدأ</Button>
        <Link href="/login" className="link-btn">عندي حساب</Link>
      </div>
    </main>
  );
}
