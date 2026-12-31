"use client";

import Link from "next/link";
import { useState } from "react";
import { CodeIcon, ICON_BY_NAME } from "@/components/Icons";
import { ar, countAr, nouns } from "@/lib/format";

export type TrackListItem = {
  id: string;
  name: string;
  fieldName: string;
  icon: string | null;
  stageNames: string[];
  stageCount: number;
  sourceCount: number;
  minutes: number;
  allFree: boolean;
  enrolled: boolean;
  currentStageOrd: number | null;
  doneStages: number;
};

export function TracksList({ tracks }: { tracks: TrackListItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "free">("all");

  const visible = tracks.filter((track) => {
    const matchesQuery = track.name.includes(query.trim()) || track.fieldName.includes(query.trim());
    const matchesFilter = filter === "all" || track.allFree;
    return matchesQuery && matchesFilter;
  });

  return (
    <>
      <div className="filters">
        <input
          className="filters__search"
          placeholder="ابحث عن مسار..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          className={`chip${filter === "all" ? " chip--on" : ""}`}
          onClick={() => setFilter("all")}
          type="button"
        >
          كل المسارات
        </button>
        <button
          className={`chip${filter === "free" ? " chip--on" : ""}`}
          onClick={() => setFilter("free")}
          type="button"
        >
          مجاني
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="card">
          <p className="small muted">مفيش مسار بالاسم ده. جرّب كلمة تانية.</p>
        </div>
      ) : null}

      {visible.map((track) => {
        const Icon = ICON_BY_NAME[track.icon ?? "spark"] ?? CodeIcon;
        const pct = track.stageCount ? Math.round((track.doneStages / track.stageCount) * 100) : 0;
        return (
          <div className="track-row" key={track.id}>
            <div style={{ minWidth: 0 }}>
              <div>
                <div className="track-row__name">{track.name}</div>
                <div className="track-row__meta">
                  {countAr(track.stageCount, nouns.stage)} ·{" "}
                  {track.sourceCount
                    ? countAr(track.sourceCount, nouns.source)
                    : "لسه من غير مصادر"}{" "}
                  · {ar(Math.round(track.minutes / 60))} ساعة
                </div>
                {track.enrolled ? (
                  <div className="progress" style={{ marginTop: 8, maxWidth: 190 }}>
                    <span style={{ width: `${pct}%` }} />
                  </div>
                ) : null}
              </div>

              <div className="track-row__pills" style={{ marginTop: 10 }}>
                {track.stageNames.slice(0, 5).map((name, index) => {
                  const done = index < track.doneStages;
                  const now = track.currentStageOrd === index + 1;
                  return (
                    <span
                      key={`${track.id}-${index}`}
                      className={`pill${done ? " pill--teal" : now ? " pill--orange" : ""}`}
                      style={!done && !now && index > 2 ? { borderStyle: "dashed", color: "#8A7862" } : undefined}
                    >
                      {name.length > 26 ? `${name.slice(0, 26)}…` : name}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="track-row__side">
              {track.enrolled ? (
                <Link className="btn btn--primary btn--sm" href="/app/track">
                  {track.currentStageOrd ? `كمل المرحلة ${ar(track.currentStageOrd)}` : "كمل المسار"}
                </Link>
              ) : (
                <Link className="btn btn--sm" href={`/onboarding/field?track=${track.id}`}>
                  ابدأ المسار
                </Link>
              )}
              <span className="round-btn" aria-hidden="true">
                <Icon size={14} />
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
}
