import { ChoiceCards, OnboardingShell, type Choice } from "@/components/OnboardingShell";

const Tech = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="6.4" stroke="#33200f" strokeWidth="1.6" />
    <path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3" stroke="#33200f" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="12" cy="12" r="1.6" fill="#33200f" />
  </svg>
);

const Lang = (
  <svg width="34" height="24" viewBox="0 0 34 24" fill="none">
    <text
      x="16"
      y="19"
      textAnchor="middle"
      fontFamily="Noto Kufi Arabic, sans-serif"
      fontSize="20"
      fontWeight="500"
      fill="#33200f"
    >
      ت
    </text>
    <text x="26" y="19.5" textAnchor="middle" fontFamily="Noto Kufi Arabic, sans-serif" fontSize="19" fontWeight="500" fill="#33200f">
      A
    </text>
  </svg>
);

const choices: Choice[] = [
  {
    href: "/app/tracks",
    tone: "peach",
    icon: Tech,
    title: "تقني",
    body: (
      <>
        تحليل بيانات، بايثون، UX/UI،
        <br />
        تسويق رقمي، ذكاء اصطناعي.
      </>
    ),
    cta: "افتح المسارات",
  },
  {
    href: "/app/languages",
    tone: "teal",
    icon: Lang,
    title: "لغات",
    body: (
      <>
        إنجليزي، الماني، إيطالي —
        <br />
        بمستويات ومصادر لكل مستوى.
      </>
    ),
    cta: "افتح اللغات",
  },
];

export default function FieldPage() {
  return (
    <OnboardingShell title="تحب تتعلم إيه؟" sub="كل قسم فيه مساراته ومراحله ومصادره." skip="/today">
      <ChoiceCards choices={choices} />
    </OnboardingShell>
  );
}
