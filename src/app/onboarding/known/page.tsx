import { ChoiceCards, OnboardingShell, type Choice } from "@/components/OnboardingShell";
import { QUESTIONS } from "@/content/onboarding";
import { ar } from "@/lib/format";

const Question = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M9.4 8.6a2.7 2.7 0 1 1 3.6 2.5c-.6.3-1 .9-1 1.6v.6"
      stroke="#33200f"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="12" cy="17.2" r="1.1" fill="#33200f" />
  </svg>
);

const Check = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
    <path d="M7.5 12.3l3.2 3.1 5.8-6.6" stroke="#33200f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const choices: Choice[] = [
  {
    href: "/onboarding/field",
    tone: "peach",
    icon: Check,
    title: "أيوه، عارف",
    body: (
      <>
        اختار مجالك او مسارك بنفسك
        <br />
        وابدأ على طول.
      </>
    ),
    cta: "اختار بنفسي",
  },
  {
    href: "/onboarding/q/1",
    tone: "teal",
    icon: Question,
    title: "لأ، مش عارف",
    body: (
      <>
        {ar(QUESTIONS.length)} أسئلة صغيرة، وبعدها
        <br />
        نرشحلك ٣ مجالات بالنسبة.
      </>
    ),
    cta: "ابدأ الأسئلة",
  },
];

export default function KnownPage() {
  return (
    <OnboardingShell
      title="إنت عارف عايز تتعلم إيه؟"
      sub="عشان منضيعش وقتك في حاجة مش وقفتك."
      skip="/today"
    >
      <ChoiceCards choices={choices} />
    </OnboardingShell>
  );
}
