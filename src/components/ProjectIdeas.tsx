"use client";

import { useState } from "react";
import { chooseIdeaAction } from "@/app/actions/project";

export type Idea = { title: string; requirement?: string; steps: string[] };

/** item 23: three ideas; the opened one shows its own «المطلوب منك», the chosen one turns darker */
export function ProjectIdeas({
  ideas,
  stageId,
  chosenIndex,
  fallbackRequirement,
}: {
  ideas: Idea[];
  stageId: string;
  chosenIndex: number | null;
  fallbackRequirement: string[];
}) {
  const [open, setOpen] = useState<number | null>(chosenIndex);
  if (!ideas.length) return null;
  return (
    <section className="trk-card">
      <h2 className="trk-card__label">أفكار للمشروع</h2>
      <p className="trk-card__meta">دوس على فكرة تشوف المطلوب منك وخطواتها، وبعدها اختارها.</p>
      <div className="stack" style={{ marginTop: 10 }}>
        {ideas.map((idea, index) => {
          const isOpen = open === index;
          const isChosen = chosenIndex === index;
          const requirement = (idea.requirement ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
          const lines = requirement.length ? requirement : fallbackRequirement;
          return (
            <div
              key={idea.title}
              className={`lng-panel${isOpen ? " lng-panel--peach" : ""}${isChosen ? " lng-panel--chosen" : ""}`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                className="lng-panel__head"
                style={{ width: "100%", background: "transparent", border: 0, cursor: "pointer", textAlign: "right" }}
              >
                <span className="lng-panel__title">{idea.title}</span>
                <span className="lng-count">{isChosen ? "اخترت دي" : isOpen ? "اقفل" : "شوف التفاصيل"}</span>
              </button>
              {isOpen ? (
                <div style={{ marginTop: 10 }}>
                  {lines.length ? (
                    <>
                      <div className="tiny idea-label" style={{ fontWeight: 700, marginBottom: 6 }}>المطلوب منك</div>
                      <div className="sub-list">
                        {lines.map((line, lineIndex) => (
                          <div className="sub-list__row" key={line}>
                            <span className="sub-list__num">{lineIndex + 1}</span>
                            <span>{line}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {idea.steps.length ? (
                    <>
                      <div className="tiny idea-label" style={{ fontWeight: 700, margin: "10px 0 6px" }}>خطواتها</div>
                      <div className="sub-list">
                        {idea.steps.map((step, stepIndex) => (
                          <div className="sub-list__row" key={step}>
                            <span className="sub-list__num">{stepIndex + 1}</span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  <form action={chooseIdeaAction} style={{ marginTop: 10 }}>
                    <input type="hidden" name="stageId" value={stageId} />
                    <input type="hidden" name="ideaIndex" value={index} />
                    <button className={`btn btn--sm${isChosen ? " btn--primary" : ""}`} type="submit">
                      {isChosen ? "ده المشروع اللي اخترته" : "اختار المشروع ده"}
                    </button>
                  </form>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
