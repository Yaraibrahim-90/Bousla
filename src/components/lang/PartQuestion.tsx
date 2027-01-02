"use client";

import { useState, useTransition } from "react";
import { checkAnswerAction } from "@/app/actions/study";

export function PartQuestion({
  questionId,
  prompt,
  options,
}: {
  questionId: string;
  prompt: string;
  options: string[];
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; correctIndex: number } | null>(null);
  const [pending, start] = useTransition();

  function choose(index: number) {
    setPicked(index);
    start(async () => {
      const answer = await checkAnswerAction(questionId, index);
      setResult(answer);
    });
  }

  return (
    <div>
      <p className="lng-skill__t" style={{ fontSize: 12.5, marginTop: 8 }}>
        {prompt}
      </p>
      <div className="quiz-opts" style={{ marginTop: 9 }}>
        {options.map((option, index) => {
          const isPicked = picked === index;
          const isRight = result && result.correctIndex === index;
          const isWrongPick = result && isPicked && !result.correct;
          return (
            <button
              key={`${option}-${index}`}
              type="button"
              onClick={() => choose(index)}
              disabled={pending}
              className={`quiz-opt${isPicked ? " quiz-opt--on" : ""}`}
              style={isRight ? { background: "var(--teal-soft)" } : isWrongPick ? { background: "#fbe0dc" } : undefined}
            >
              <span className="opt__radio">
                <i />
              </span>
              <span className="opt__text">{option}</span>
            </button>
          );
        })}
      </div>
      {result ? (
        <p className="lng-note" style={{ marginTop: 8 }}>
          {result.correct ? "صح — كمل." : "الإجابة الصح مبيّنة فوق. الجزء بيكمل عادي."}
        </p>
      ) : null}
    </div>
  );
}
