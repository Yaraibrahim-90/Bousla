import type { FieldRow } from "./types";

export type QOption = { label: string; weights: Record<string, number> };
export type Question = { id: string; title: string; options: QOption[] };

/**
 * The 5 onboarding questions. `fields` has no tag columns in the schema yet, so the
 * scoring maps answers to field *slugs*. A field whose slug is not listed here simply
 * scores 0 and shows up only when nothing else matches.
 */
export const QUESTIONS: Question[] = [
  {
    id: "q1",
    title: "إيه أحب حاجة ليك في الشغل أو المذاكرة؟",
    options: [
      { label: "أرقام وجداول ومقارنات", weights: { "data-analysis": 3, ai: 1 } },
      { label: "كود ومنطق وحل مشاكل", weights: { python: 3, ai: 2 } },
      { label: "شكل وتفاصيل وذوق", weights: { uiux: 3 } },
      { label: "كلام ومحتوى وناس", weights: { "digital-marketing": 3 } },
    ],
  },
  {
    id: "q2",
    title: "لو قدامك مشكلة، بتبدأ إزاي؟",
    options: [
      { label: "أجمع بيانات وأشوف الأرقام الأول", weights: { "data-analysis": 3, ai: 1 } },
      { label: "أجرّب حل بكود على طول", weights: { python: 3 } },
      { label: "أرسمها وأعمل سكتش", weights: { uiux: 3 } },
      { label: "أسأل الناس وأشوف السوق", weights: { "digital-marketing": 2, ai: 1 } },
    ],
  },
  {
    id: "q3",
    title: "إيه الحاجة اللي نفسك تعملها في شغلك؟",
    options: [
      { label: "تقرير يوضّح قرار", weights: { "data-analysis": 3 } },
      { label: "أداة أو بوت بيشتغل لوحده", weights: { python: 2, ai: 3 } },
      { label: "تطبيق أو موقع شكله حلو", weights: { uiux: 3 } },
      { label: "حملة بتجيب عملاء", weights: { "digital-marketing": 3 } },
    ],
  },
  {
    id: "q4",
    title: "إيه أحب مادة درستها؟",
    options: [
      { label: "رياضيات أو إحصاء", weights: { "data-analysis": 3, ai: 2 } },
      { label: "حاسب أو برمجة", weights: { python: 3, ai: 2 } },
      { label: "فنون أو رسم", weights: { uiux: 3 } },
      { label: "لغة أو تعبير", weights: { "digital-marketing": 3 } },
    ],
  },
  {
    id: "q5",
    title: "بعد سنتين نفسك تكون فين؟",
    options: [
      { label: "محلل بيانات في شركة", weights: { "data-analysis": 3 } },
      { label: "مطوّر بايثون", weights: { python: 3 } },
      { label: "مصمم منتجات رقمية", weights: { uiux: 3 } },
      { label: "مسؤول تسويق", weights: { "digital-marketing": 3 } },
      { label: "أشتغل على الذكاء الاصطناعي", weights: { ai: 3 } },
    ],
  },
];

export function suggestFields(
  fields: FieldRow[],
  answers: Record<string, number>,
  limit = 3,
): FieldRow[] {
  const scores = new Map<string, number>();
  for (const field of fields) scores.set(field.id, 0);

  for (const question of QUESTIONS) {
    const picked = answers[question.id];
    if (picked === undefined || picked === null) continue;
    const option = question.options[picked];
    if (!option) continue;
    for (const field of fields) {
      const weight = option.weights[field.slug] ?? 0;
      if (weight) scores.set(field.id, (scores.get(field.id) ?? 0) + weight);
    }
  }

  return [...fields]
    .sort((a, b) => {
      const diff = (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0);
      if (diff !== 0) return diff;
      return a.sort - b.sort;
    })
    .slice(0, limit);
}
