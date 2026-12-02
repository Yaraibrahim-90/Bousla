import Link from "next/link";
import { BackButton } from "@/components/ui";
import AuthForm from "@/components/AuthForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="screen">
      <div className="screen-body" style={{ padding: "20px 24px 28px", gap: 18 }}>
        <BackButton href="/" />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ fontSize: 32 }}>أهلاً بيك تاني</h1>
          <p className="muted">سجّل دخولك وكمّل من حيث وقفت.</p>
        </div>
        <AuthForm mode="login" next={next} />
        <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="link-btn">مفيش عندي حساب</Link>
      </div>
    </main>
  );
}
