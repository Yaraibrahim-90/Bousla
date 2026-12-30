"use client";

import { useActionState, useState } from "react";
import { checkAnswerAction, completeTaskAction, type ActionResult } from "@/app/actions/study";
import { ar } from "@/lib/format";

const initial: ActionResult = {};

type Question = { id: string; questionAr: string; options: string[] };

type Props = {
  taskId: string;
  stageOrd: number;
  questions: Question[];
};

export function QuizRunner({ taskId, stageOrd, questions }: Props) {
  const [state, formAction, pending] = useActionState(completeTaskAction, initial);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<{ correctIndex: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const total = questions.length;
  const pass = Math.ceil(total * 0.7);
  const answered = Object.keys(answers).length;
  const correctSoFar = Object.values(results).filter(Boolean).length;
  const current = questions[index];

  async function choose(optionIndex: number) {
    if (!current || revealed) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optionIndex }));
    setBusy(true);
    const result = await checkAnswerAction(current.id, optionIndex);
    setBusy(false);
    if (result) {
      setRevealed({ correctIndex: result.correctIndex });
      setResults((prev) => ({ ...prev, [current.id]: result.correct }));
    }
  }

  function advance() {
    setRevealed(null);
    setIndex((i) => Math.min(i + 1, total - 1));
  }

  if (!total) {
    return (
      <div className="stg">
        <div className="empty-box">
          <p className="empty-box__title">المرحلة دي لسه من غير أسئلة</p>
          <p className="empty-box__body">
            أول ما تتضاف أسئلتها هتلاقيها هنا. تقدر تعلّم الجزء كخلص من غير كويز.
          </p>
        </div>
        <form action={formAction}>
          <input type="hidden" name="taskId" value={taskId} />
          <button className="btn btn--primary" type="submit" disabled={pending}>
            {pending ? "بنسجّل..." : "علّم الجزء كخلص"}
          </button>
        </form>
        {state.error ? <div className="form-error">{state.error}</div> : null}
      </div>
    );
  }

  const picked = answers[current.id];
  const isLast = index === total - 1;

  return (
    <div className="trk">
      <div className="trk__side">
        <section className="trk-card trk-card--peach">
          <h2 className="trk-card__label">نتيجتك لحد دلوقتي</h2>
          <p className="quiz-score">{`${ar(correctSoFar)} صح`}</p>
          <p className="trk-card__meta">{`من ${ar(answered)} سؤال · محتاج ${ar(pass)} عشان تنجح`}</p>
          <div className="trk-progress">
            <span style={{ width: `${Math.min(100, pass ? Math.round((correctSoFar / pass) * 100) : 0)}%` }} />
          </div>
        </section>

        <section className="trk-card trk-card--teal trk-card--grow">
          <h2 className="trk-card__label">لو منجحتش</h2>
          <p className="trk-card__body">ترجع للأجزاء اللي غلطت فيها، وبعدها تعيد الكويز — مفيش عقوبة.</p>
        </section>
      </div>

      <div className="quiz">
        <div className="quiz-bar">
          <span className="quiz-bar__title">
            {`كويز المرحلة ${ar(stageOrd)} · السؤال ${ar(index + 1)} من ${ar(total)}`}
          </span>
          <span className="pill pill--sm">{`لازم ${ar(pass)} صح`}</span>
          <div className="quiz-bar__track">
            <span style={{ width: `${Math.round(((index + 1) / total) * 100)}%` }} />
          </div>
        </div>

        <section className="quiz-card">
          <p className="quiz-card__kicker">اختار الإجابة الصح</p>
          <h2 className="quiz-card__question">{current.questionAr}</h2>

          <div className="quiz-opts">
            {current.options.map((option, optionIndex) => {
              const isPicked = picked === optionIndex;
              const isRight = revealed ? revealed.correctIndex === optionIndex : false;
              const isWrongPick = Boolean(revealed && isPicked && results[current.id] === false);
              return (
                <button
                  key={option}
                  type="button"
                  className={`quiz-opt${isPicked ? " is-picked" : ""}${isRight ? " is-right" : ""}${
                    isWrongPick ? " is-wrong" : ""
                  }`}
                  onClick={() => choose(optionIndex)}
                  disabled={Boolean(revealed) || busy}
                >
                  <span className="quiz-opt__label">{option}</span>
                  <span className="quiz-opt__radio" />
                </button>
              );
            })}
          </div>

          <p className="quiz-card__note">لو غلطت بنوريك الإجابة الصح وبعدها.</p>
        </section>

        <form action={formAction} className="quiz-foot">
          <input type="hidden" name="taskId" value={taskId} />
          {Object.entries(answers).map(([id, value]) => (
            <input key={id} type="hidden" name={`q_${id}`} value={value} />
          ))}

          <span className="quiz-foot__hint">مفيش وقت — تقدر توقف وتكمل بعدين.</span>
          <div className="quiz-foot__btns">
            <button
              className="btn"
              type="button"
              onClick={advance}
              disabled={isLast}
            >
              تخطي السؤال
            </button>
            {isLast ? (
              <button className="btn btn--primary" type="submit" disabled={pending || answered < total}>
                {pending ? "بنحسب..." : "خلّص الكويز"}
              </button>
            ) : (
              <button className="btn btn--primary" type="button" onClick={advance} disabled={!revealed}>
                التالي
              </button>
            )}
          </div>
        </form>

        {state.error ? <div className="form-error">{state.error}</div> : null}
      </div>
    </div>
  );
}
