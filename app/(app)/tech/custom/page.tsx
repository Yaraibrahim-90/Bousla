import { BackButton } from "@/components/ui";

export default function Page() {
  return (
    <>
      <BackButton href="/tech" />
      <h1 style={{ fontSize: 28 }}>كورس أو مصدر خاص</h1>
      <p className="muted">شاشة لزق الرود ماب هتتبني هنا (J17).</p>
    </>
  );
}
