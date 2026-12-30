"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QUESTIONS } from "@/content/onboarding";

/* One question per screen. Answers live in the URL (?a=1,3,2...), nothing is stored. */
export function QuestionScreen({ n, answers }: { n: number; answers: number[] }) {
  const router = useRouter();
  const q = QUESTIONS[n - 1];
  const [pick, setPick] = useState<number | null>(answers[n - 1] ?? null);

  if (!q) return null;

  const next = () => {
    if (pick === null) return;
    const merged = [...answers];
    merged[n - 1] = pick;
    const a = merged.join(",");
    router.push(n < QUESTIONS.length ? `/onboarding/q/${n + 1}?a=${a}` : `/onboarding/recommend?a=${a}`);
  };

  return (
    <>
      <h1 className="ob__title ob__title--q">{q.question}</h1>
      <p className="ob__sub">{q.sub}</p>

      <div className="opts">
        {q.options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setPick(i)}
            className={`opt ${pick === i ? "opt--on" : ""}`}
          >
            <span className="opt__radio">{pick === i ? <i /> : null}</span>
            <span className="opt__text">{o.label}</span>
          </button>
        ))}
      </div>

      <div className="opts__next">
        <button type="button" className="btn btn--primary" onClick={next} disabled={pick === null}>
          التالي
        </button>
      </div>

    </>
  );
}
