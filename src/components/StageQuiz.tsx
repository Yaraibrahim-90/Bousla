"use client";

import Link from "next/link";
import { useActionState } from "react";
import { gradeStageQuizAction } from "@/app/actions/study";
import { ar } from "@/lib/format";

type Question = { id: string; question_ar: string; options: string[]; sort: number };

type State = { score?: number; total?: number; passed?: boolean; error?: string };

export function StageQuiz({
  stageId,
  stageOrd,
  questions,
  projectHref,
}: {
  stageId: string;
  stageOrd: number;
  questions: Question[];
  projectHref: string;
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(gradeStageQuizAction, {});

  if (state.score !== undefined) {
    return (
      <div className="sub-stack">
        <section className="trk-card trk-card--teal">
          <h2 className="trk-card__label">{state.passed ? "عدّيت أسئلة المرحلة" : "محتاج تعيد الأسئلة"}</h2>
          <p className="trk-card__big">{`${ar(state.score)}٪`}</p>
          <p className="trk-card__meta">
            {state.passed
              ? "الخطوة اللي بعدها: مشروع المرحلة."
              : "راجع المرحلة تاني، وبعدها عيد الأسئلة — تقدر تعيدها في أي وقت."}
          </p>
          <div className="adm-filters" style={{ marginTop: 12 }}>
            {state.passed ? (
              <Link className="btn btn--primary" href={projectHref}>
                مشروع المرحلة
              </Link>
            ) : (
              <Link className="btn" href={`/app/stage/${stageId}/quiz`}>
                عيد الأسئلة
              </Link>
            )}
            <Link className="btn" href={`/app/stage/${stageId}`}>
              رجوع للمرحلة
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <form action={formAction} className="sub-stack">
      <input type="hidden" name="stageId" value={stageId} />
      {questions.map((question, index) => (
        <section className="trk-card" key={question.id}>
          <h2 className="trk-card__label">{`سؤال ${ar(index + 1)}`}</h2>
          <p className="trk-card__body">{question.question_ar}</p>
          <div className="adm-list">
            {question.options.map((option, optionIndex) => (
              <label className="adm-row adm-row--tight" key={option} style={{ cursor: "pointer" }}>
                <input type="radio" name={`q_${question.id}`} value={optionIndex} style={{ marginInlineEnd: 8 }} />
                <div className="adm-row__body">
                  <div className="adm-row__title">{option}</div>
                </div>
              </label>
            ))}
          </div>
        </section>
      ))}

      {state.error ? <div className="form-error">{state.error}</div> : null}

      <div className="adm-form__actions">
        <button className="btn btn--primary" type="submit" disabled={pending}>
          {pending ? "بنصحح..." : `صحّح أسئلة المرحلة ${ar(stageOrd)}`}
        </button>
      </div>
    </form>
  );
}
