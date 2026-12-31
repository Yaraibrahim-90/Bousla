"use client";

import { useState } from "react";
import { checkAnswerAction } from "@/app/actions/study";
import type { SliceQuestionRow } from "@/lib/data";
import { ar } from "@/lib/format";

type Props = { questions: SliceQuestionRow[] };

export function PartQuestions({ questions }: Props) {
  const [answers, setAnswers] = useState<Record<string, { correct: boolean; correctIndex: number }>>({});
  const [busy, setBusy] = useState<string | null>(null);

  async function pick(questionId: string, optionIndex: number) {
    if (answers[questionId] || busy) return;
    setBusy(questionId);
    const result = await checkAnswerAction(questionId, optionIndex);
    setBusy(null);
    if (result) setAnswers((prev) => ({ ...prev, [questionId]: result }));
  }

  if (!questions.length) {
    return (
      <section className="trk-card">
        <h2 className="trk-card__label">سؤال بعد الجزء</h2>
        <p className="trk-card__body">مفيش سؤال على الجزء دا لسه.</p>
      </section>
    );
  }

  return (
    <section className="trk-card">
      <h2 className="trk-card__label">
        {questions.length === 1 ? "سؤال بعد الجزء" : `${ar(questions.length)} أسئلة بعد الجزء`}
      </h2>
      {questions.map((question) => {
        const answer = answers[question.id];
        return (
          <div className="pq" key={question.id}>
            <p className="q__text">{question.question_ar}</p>
            <div className="q__opts">
              {question.options.map((option, optionIndex) => {
                const isRight = answer ? answer.correctIndex === optionIndex : false;
                const isWrong = Boolean(answer && !answer.correct && !isRight);
                return (
                  <button
                    key={option}
                    type="button"
                    className={`quiz-opt${isRight ? " is-right" : ""}${isWrong ? " is-wrong" : ""}`}
                    onClick={() => pick(question.id, optionIndex)}
                    disabled={Boolean(answer) || busy === question.id}
                  >
                    <span className="quiz-opt__label">{option}</span>
                    <span className="quiz-opt__radio" />
                  </button>
                );
              })}
            </div>
            {answer ? (
              <p className={`pq__state${answer.correct ? " is-right" : " is-wrong"}`}>
                {answer.correct ? "صح." : "غلط، الصح معلّم فوق."}
              </p>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
