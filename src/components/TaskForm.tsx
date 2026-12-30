"use client";

import { useActionState } from "react";
import { completeTaskAction, type ActionResult } from "@/app/actions/study";
import { FileField } from "@/components/FileField";
import { ar } from "@/lib/format";

type Question = { id: string; question_ar: string; options: string[] };

const initial: ActionResult = {};

export function TaskForm({
  taskId,
  questions,
  disabled,
}: {
  taskId: string;
  questions: Question[];
  disabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(completeTaskAction, initial);

  if (disabled) {
    return (
      <div className="score-box">
        الدرس ده متسجل إنه خلص. تقدمك محفوظ في ملفك.
      </div>
    );
  }

  return (
    <form action={formAction} className="stack">
      <input type="hidden" name="taskId" value={taskId} />

      {questions.map((question, index) => (
        <div className="quiz-q" key={question.id}>
          <div className="quiz-q__title">
            {ar(index + 1)}. {question.question_ar}
          </div>
          {question.options.map((option, optionIndex) => (
            <label className="quiz-opt" key={`${question.id}-${optionIndex}`}>
              <input type="radio" name={`q_${question.id}`} value={optionIndex} required />
              {option}
            </label>
          ))}
        </div>
      ))}

      {questions.length === 0 ? (
        <div className="form-note">المرحلة دي لسه من غير أسئلة، تقدر تخلص الدرس عادي.</div>
      ) : null}

      <div className="card">
        <label className="label" htmlFor="proof">
          إثبات إنك عملت (اختياري)
        </label>
        <FileField id="proof" name="proof" accept="image/*,.pdf,.ipynb,.csv,.xlsx" />
        <div className="tiny muted" style={{ marginTop: 6 }}>
          صورة، PDF، أو ملف النوتبوك — لحد ٨ ميجا.
        </div>
      </div>

      {state.error ? <div className="form-error">{state.error}</div> : null}

      <button className="btn btn--primary btn--lg" type="submit" disabled={pending}>
        {pending ? "بنحفظ..." : "خلصت"}
      </button>
    </form>
  );
}
