import Link from "next/link";
import { OnboardingHead } from "@/components/OnboardingHead";
import { QuestionScreen } from "@/components/QuestionScreen";
import { QUESTIONS } from "@/content/onboarding";

export default async function QuestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ n: string }>;
  searchParams: Promise<{ a?: string }>;
}) {
  const { n } = await params;
  const { a } = await searchParams;
  const step = Math.min(Math.max(Number(n) || 1, 1), QUESTIONS.length);
  const answers = (a ?? "")
    .split(",")
    .map((v) => Number(v))
    .filter((v) => !Number.isNaN(v));

  return (
    <main className="site">
      <OnboardingHead />

      <div className="qhead">
        <div className="prog prog--q">
          {QUESTIONS.map((_, i) => (
            <span
              key={i}
              className={`prog__bar ${i + 1 < step ? "is-teal" : i + 1 === step ? "is-orange" : ""}`}
            />
          ))}
        </div>
        <Link
          href={step > 1 ? `/onboarding/q/${step - 1}?a=${answers.join(",")}` : "/onboarding/known"}
          className="qback"
          aria-label="رجوع"
        >
          <svg width="9" height="15" viewBox="0 0 9 15" fill="none">
            <path d="M7.4 1.4 1.6 7.5l5.8 6.1" stroke="#33200f" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>

      <QuestionScreen n={step} answers={answers} />
    </main>
  );
}
