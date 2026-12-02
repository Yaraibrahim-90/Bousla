import Link from "next/link";
import { BackButton } from "@/components/ui";
import AuthForm from "@/components/AuthForm";

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="screen">
      <div className="screen-body" style={{ padding: "20px 24px 28px", gap: 18 }}>
        <BackButton href="/" />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ fontSize: 32 }}>أنشئ حسابك</h1>
          <p className="muted">دقيقة واحدة، وبعدها نبدأ.</p>
        </div>
        <AuthForm mode="signup" next={next} />
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="link-btn">عندي حساب</Link>
      </div>
    </main>
  );
}
