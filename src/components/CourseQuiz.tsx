"use client";

import { useState } from "react";
import Link from "next/link";
import { ar } from "@/lib/format";
import { checkCourseAnswerAction } from "@/app/actions/course-quiz";

type Question = { q: string; options: string[] };

export function CourseQuiz({
  courseId,
  questions,
  projectHref,
}: {
  courseId: string;
  questions: Question[];
  projectHref: string;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; correctIndex: number } | null>(null);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);

  const question = questions[index];

  const choose = async (optionIndex: number) => {
    if (result) return;
    setPicked(optionIndex);
    const answer = await checkCourseAnswerAction(courseId, index, optionIndex);
    if (answer) {
      setResult(answer);
      if (answer.correct) setRight((value) => value + 1);
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setResult(null);
  };

  if (done) {
    return (
      <section className="trk-card">
        <h2 className="trk-card__label">خلصت أسئلة الكورس</h2>
        <p className="trk-card__meta">{`${ar(right)} من ${ar(questions.length)} صح.`}</p>
        <Link className="btn btn--primary btn--sm" href={projectHref} style={{ marginTop: 10 }}>
          مشروع الكورس ←
        </Link>
      </section>
    );
  }

  return (
    <section className="trk-card">
      <p className="trk-card__meta">{`سؤال ${ar(index + 1)} من ${ar(questions.length)}`}</p>
      <h2 className="trk-card__label" style={{ marginTop: 6 }}>{question.q}</h2>
      <div className="stack" style={{ marginTop: 10 }}>
        {question.options.map((option, optionIndex) => {
          const isPicked = picked === optionIndex;
          const isRight = result && result.correctIndex === optionIndex;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(optionIndex)}
              className={`btn btn--sm${isRight ? " btn--teal" : isPicked && result && !result.correct ? " btn--peach" : ""}`}
              style={{ justifyContent: "flex-start", textAlign: "right" }}
            >
              {option}
            </button>
          );
        })}
      </div>
      {result ? (
        <div style={{ marginTop: 12 }}>
          <p className="tiny muted">{result.correct ? "صح." : "مش صح."}</p>
          <button className="btn btn--primary btn--sm" type="button" onClick={next}>
            {index + 1 >= questions.length ? "خلّص الأسئلة" : "السؤال اللي بعده"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
