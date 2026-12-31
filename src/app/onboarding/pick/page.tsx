import { ChoiceCards, OnboardingShell, type Choice } from "@/components/OnboardingShell";

/* deck img-003, step ٣: «عارف» → تقني ولا لغات، وبعدها المسارات */
const TechIcon = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M5 17V9m5 8V6m5 11v-6m5 6V8" stroke="#33200f" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const LangIcon = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M4 6h9M8.5 6v2c0 3-1.6 5.6-4 7m2-4c1.2 2 3 3.4 5 4" stroke="#33200f" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M13 18l3-8 3 8m-5-2.6h4" stroke="#33200f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const choices: Choice[] = [
  {
    href: "/app/tracks",
    tone: "peach",
    icon: TechIcon,
    title: "تقني",
    body: (
      <>
        بيانات، برمجة، تصميم، تسويق
        <br />
        وكل المسارات التقنية.
      </>
    ),
    cta: "افتح تقني",
  },
  {
    href: "/app/languages",
    tone: "teal",
    icon: LangIcon,
    title: "لغات",
    body: (
      <>
        إنجليزي، ألماني، فرنسي
        <br />
        من A1 لـ C2.
      </>
    ),
    cta: "افتح لغات",
  },
];

export default function PickPage() {
  return (
    <OnboardingShell
      title="تحب تتعلم إيه؟"
      sub="تقني ولا لغات — تقدر تغيّر بعدين في أي وقت."
      skip="/today"
    >
      <ChoiceCards choices={choices} />
    </OnboardingShell>
  );
}
