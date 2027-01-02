"use client";

import Link from "next/link";
import { useState } from "react";
import { createChallengeAction } from "@/app/actions/community";
import { ar } from "@/lib/format";

const DAY_OPTIONS = [7, 14, 30];
const MIN_OPTIONS = [10, 20, 30, 60];
const RULE_OPTIONS = ["ستريك ما يتكسرش", "مهمة واحدة في اليوم", "الترتيب بالأيام"];
const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

type Track = { id: string; name_ar: string };

export function NewChallengeForm({ tracks }: { tracks: Track[] }) {
  const now = new Date();
  const [mode, setMode] = useState<"free" | "track">("free");
  const [trackId, setTrackId] = useState(tracks[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [dailyTask, setDailyTask] = useState("");
  const [days, setDays] = useState(30);
  const [customDays, setCustomDays] = useState(false);
  const [customDaysValue, setCustomDaysValue] = useState(21);
  const [minutes, setMinutes] = useState(20);
  const [rules, setRules] = useState<string[]>([]);
  const startDay = now.getDate();
  const startMonth = now.getMonth() + 1;
  const startYear = now.getFullYear();
  const trackName = tracks.find((row) => row.id === trackId)?.name_ar ?? "";

  const toggleRule = (rule: string) =>
    setRules((current) => (current.includes(rule) ? current.filter((row) => row !== rule) : [...current, rule]));

  const daysLabel = `${ar(days)} يوم`;
  const minutesLabel = minutes === 60 ? "ساعة" : `${ar(minutes)} د`;

  const preview = [
    title.trim() || "تحدي من غير اسم لسه",
    dailyTask.trim() || null,
    daysLabel,
    minutesLabel,
    mode === "track" && trackName ? `على مسار ${trackName}` : "تحدي حر",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <form action={createChallengeAction} className="me-card">
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="track_id" value={mode === "track" ? trackId : ""} />

      <div className="chal-choice">
        <button
          type="button"
          className={`chal-choice__card${mode === "free" ? " chal-choice__card--on" : ""}`}
          onClick={() => setMode("free")}
        >
          <b>تحدي حر</b>
          <span>انت وأصحابك بتحددوا المهمة</span>
        </button>
        <button
          type="button"
          className={`chal-choice__card${mode === "track" ? " chal-choice__card--on" : ""}`}
          onClick={() => setMode("track")}
        >
          <b>من رود ماب</b>
          <span>بيتكي على مسار من مساراتك</span>
        </button>
      </div>

      {mode === "track" ? (
        <div className="adm-form__row">
          <span>على أي مسار</span>
          {tracks.length ? (
            <div className="adm-filters" style={{ margin: "4px 0 0" }}>
              {tracks.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  className={`adm-chip${trackId === track.id ? " adm-chip--on" : ""}`}
                  onClick={() => setTrackId(track.id)}
                >
                  {track.name_ar}
                </button>
              ))}
            </div>
          ) : (
            <p className="me-empty">لسه مفيش مسارات منشورة تنزّل منها تحدي.</p>
          )}
        </div>
      ) : null}

      <label className="adm-form__row">
        <span>اسم التحدي</span>
        <input
          className="input"
          name="title_ar"
          required
          placeholder="تحدي الشلة"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>

      <label className="adm-form__row">
        <span>المهمة اليومية</span>
        <input
          className="input"
          name="daily_task_ar"
          placeholder="ساعة مذاكرة أو تمرين واحد في بايثون"
          value={dailyTask}
          onChange={(event) => setDailyTask(event.target.value)}
        />
      </label>

      <div className="adm-form__row">
        <span>المدة</span>
        <div className="adm-filters" style={{ margin: "4px 0 0" }}>
          {DAY_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              className={`adm-chip${!customDays && days === value ? " adm-chip--on" : ""}`}
              onClick={() => {
                setCustomDays(false);
                setDays(value);
              }}
            >
              {`${ar(value)} يوم`}
            </button>
          ))}
          <button
            type="button"
            className={`adm-chip${customDays ? " adm-chip--on" : ""}`}
            onClick={() => {
              setCustomDays(true);
              setDays(customDaysValue);
            }}
          >
            مخصص
          </button>
        </div>
        {customDays ? (
          <input
            className="input"
            type="number"
            min={2}
            max={120}
            value={customDaysValue}
            onChange={(event) => {
              const next = Math.max(2, Math.min(120, Number(event.target.value) || 2));
              setCustomDaysValue(next);
              setDays(next);
            }}
            style={{ maxWidth: 140, marginTop: 8 }}
            aria-label="عدد الأيام"
          />
        ) : null}
        <input type="hidden" name="days" value={days} />
      </div>

      <div className="adm-form__row">
        <span>الوقت في اليوم</span>
        <div className="adm-filters" style={{ margin: "4px 0 0" }}>
          {MIN_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              className={`adm-chip${minutes === value ? " adm-chip--on" : ""}`}
              onClick={() => setMinutes(value)}
            >
              {value === 60 ? "ساعة" : `${ar(value)} د`}
            </button>
          ))}
        </div>
        <input type="hidden" name="minutes_per_day" value={minutes} />
      </div>

      <label className="adm-form__row">
        <span>يبدأ امتى</span>
        <div className="adm-filters" style={{ margin: "4px 0 0" }}>
          <select className="input" name="start_day" defaultValue={startDay} style={{ maxWidth: 110 }}>
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {ar(d)}
              </option>
            ))}
          </select>
          <select className="input" name="start_month" defaultValue={startMonth} style={{ maxWidth: 160 }}>
            {MONTHS.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
          <select className="input" name="start_year" defaultValue={startYear} style={{ maxWidth: 130 }}>
            {[0, 1, 2].map((k) => (
              <option key={k} value={startYear + k}>
                {ar(startYear + k)}
              </option>
            ))}
          </select>
        </div>
      </label>

      <div className="adm-form__row">
        <span>القواعد</span>
        <div className="adm-filters" style={{ margin: "4px 0 0", flexWrap: "wrap" }}>
          {RULE_OPTIONS.map((rule) => (
            <button
              key={rule}
              type="button"
              className={`adm-chip${rules.includes(rule) ? " adm-chip--on" : ""}`}
              onClick={() => toggleRule(rule)}
            >
              {rule}
            </button>
          ))}
        </div>
        {rules.map((rule) => (
          <input key={rule} type="hidden" name="rules" value={rule} />
        ))}
      </div>

      <p className="chal-preview">{`كده التحدي هيطلع: ${preview}`}</p>

      <div className="adm-form__actions">
        <button className="btn btn--primary" type="submit">
          اعمل التحدي
        </button>
        <Link className="btn" href="/app/community">
          رجوع
        </Link>
      </div>
    </form>
  );
}
