/* The five onboarding questions.
   Q1 is taken from the design (img-008). Q2-Q5 are proposals in the same shape,
   waiting on Yara's approval - replace the copy here and nothing else changes.
   Each option carries the field slugs it points at; the recommendation screen
   scores fields by tag overlap with the chosen answers. */

export type Option = { label: string; tags: string[] };
export type Question = { id: number; question: string; sub: string; options: Option[] };

export const QUESTIONS: Question[] = [
  {
    id: 1,
    question: "لما تقابل مشكلة صعبة، بتعمل إيه الأول؟",
    sub: "اختار الاقرب ليك. مفيش إجابة غلط.",
    options: [
      { label: "أقسمها لخطوات صغيرة وأجرب", tags: ["python", "data-analysis"] },
      { label: "أدور على أمثلة وأستلهم منها", tags: ["uiux", "digital-marketing"] },
      { label: "أسأل ناس وأجمع آراهم", tags: ["digital-marketing", "uiux"] },
      { label: "أبص على الأرقام الأول", tags: ["data-analysis", "ai"] },
    ],
  },
  {
    id: 2,
    question: "لما تفتح حاجة جديدة، بتحب تبدأ منين؟",
    sub: "اختار الاقرب ليك. مفيش إجابة غلط.",
    options: [
      { label: "من الأساسيات خطوة خطوة", tags: ["python", "data-analysis"] },
      { label: "من مثال جاهز وأعدّل عليه", tags: ["uiux", "digital-marketing"] },
      { label: "من فيديو حد بيشرح", tags: ["digital-marketing", "python"] },
      { label: "من مشروع صغير أخلصه", tags: ["ai", "python"] },
    ],
  },
  {
    id: 3,
    question: "إيه أكتر حاجة بتحمسك تتعلم؟",
    sub: "اختار الاقرب ليك. مفيش إجابة غلط.",
    options: [
      { label: "إني أفهم الأرقام والبيانات", tags: ["data-analysis", "ai"] },
      { label: "إني أعمل حاجة شكلها حلو", tags: ["uiux", "digital-marketing"] },
      { label: "إني أوصل لناس وأقنعهم", tags: ["digital-marketing"] },
      { label: "إني أكتب كود يشتغل", tags: ["python", "ai"] },
    ],
  },
  {
    id: 4,
    question: "وقتك في اليوم أقرب لإيه؟",
    sub: "اختار الاقرب ليك. مفيش إجابة غلط.",
    options: [
      { label: "٢٠ دقيقة بس، لازم تكون مركّزة", tags: ["python", "data-analysis"] },
      { label: "نص ساعة وأقدر أقعد", tags: ["data-analysis", "uiux"] },
      { label: "ساعة وأكتر، بحب أتعمق", tags: ["ai", "python"] },
      { label: "مش ثابت، بيختلف", tags: ["digital-marketing", "uiux"] },
    ],
  },
  {
    id: 5,
    question: "بعد ٣ شهور، نفسك تكون قادر تعمل إيه؟",
    sub: "اختار الاقرب ليك. مفيش إجابة غلط.",
    options: [
      { label: "تحليل بيانات وتقرير يوضح حاجة", tags: ["data-analysis"] },
      { label: "موقع أو تطبيق صغير شغال", tags: ["python", "uiux"] },
      { label: "حملة تسويق بمحتوى ونتايج", tags: ["digital-marketing"] },
      { label: "موديل ذكاء اصطناعي بيحل مشكلة", tags: ["ai"] },
    ],
  },
];
