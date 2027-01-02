"use client";

import { useState } from "react";
import { createGroupAction } from "@/app/actions/community";

type Track = { id: string; name_ar: string };

const JOIN_CODES: Record<string, string> = { "المسار": "track", "بلينك": "link", "بدعوة بس": "invite", "أنا بس": "owner" };
const WRITE_CODES: Record<string, string> = { "الكل": "all", "بلينك": "link", "بدعوة بس": "invite" };

export function NewGroupForm({ tracks }: { tracks: Track[] }) {
  const [kind, setKind] = useState<"track" | "free">("track");
  const [trackId, setTrackId] = useState<string>(tracks[0]?.id ?? "");
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [whoJoins, setWhoJoins] = useState("المسار");
  const [whoWrites, setWhoWrites] = useState("الكل");
  const [rules, setRules] = useState<string[]>(["سؤال = رد", "مفيش سبام"]);
  const [draftRule, setDraftRule] = useState("");

  const trackName = tracks.find((row) => row.id === trackId)?.name_ar ?? "مسار";
  const summaryName = name.trim() || "شلة تحليل البيانات — دفعة ديسمبر";
  const summary = kind === "track"
    ? `${summaryName} · على مسار ${trackName} · ${whoJoins === "المسار" ? "لكل اللي في المسار" : whoJoins}`
    : `${summaryName} · مجموعة حرة · ${whoJoins === "المسار" ? "بالينك" : whoJoins}`;

  return (
    <form action={createGroupAction} className="gnew">
      <input type="hidden" name="name_ar" value={name} />
      <input type="hidden" name="about_ar" value={about} />
      <input type="hidden" name="track_id" value={kind === "track" ? trackId : ""} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="join_mode" value={JOIN_CODES[whoJoins] ?? "link"} />
      <input type="hidden" name="write_mode" value={WRITE_CODES[whoWrites] ?? "all"} />
      <input type="hidden" name="rules_json" value={JSON.stringify(rules)} />

      <div className="gnew-types">
        <button
          type="button"
          className={`gnew-type${kind === "track" ? " is-on" : ""}`}
          onClick={() => setKind("track")}
        >
          <span className="gnew-type__title">مجموعة على مسار</span>
          <span className="gnew-type__sub">بتفتح لكل واحد يوم لوحده</span>
          <span className="gnew-type__icon" aria-hidden="true">◎</span>
        </button>
        <button
          type="button"
          className={`gnew-type${kind === "free" ? " is-on" : ""}`}
          onClick={() => setKind("free")}
        >
          <span className="gnew-type__title">مجموعة حرة</span>
          <span className="gnew-type__sub">على أي حاجة بتذاكروها</span>
          <span className="gnew-type__icon" aria-hidden="true">✎</span>
        </button>
      </div>

      <section className="me-card gnew-card">
        <div className="gnew-block">
          <span className="gnew-label">المسار</span>
          <div className="gnew-chips">
            {tracks.map((row) => (
              <button
                key={row.id}
                type="button"
                className={`gnew-chip${kind === "track" && trackId === row.id ? " is-on" : ""}`}
                onClick={() => { setKind("track"); setTrackId(row.id); }}
              >
                {row.name_ar}
              </button>
            ))}
            <button type="button" className="gnew-chip gnew-chip--ghost" onClick={() => setKind("free")}>
              + مسار
            </button>
          </div>
          <p className="gnew-hint">في مجموعة رسمية لكل مسار — دي هتكون مجموعة تانية لو عايزة واحدة لصاحبتك.</p>
        </div>

        <div className="gnew-block">
          <span className="gnew-label">اسم المجموعة</span>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="شلة تحليل البيانات — دفعة ديسمبر"
            required
          />
        </div>

        <div className="gnew-block">
          <span className="gnew-label">عن إيه؟</span>
          <textarea
            className="input"
            rows={3}
            value={about}
            onChange={(event) => setAbout(event.target.value)}
            placeholder="بنراجع وبنذاكر مع بعض، ونسأل في أي حاجة وقفت معانا"
          />
        </div>

        <div className="gnew-block">
          <span className="gnew-label">مين يدخل</span>
          <div className="gnew-chips">
            {["المسار", "بلينك", "بدعوة بس", "أنا بس"].map((option) => (
              <button
                key={option}
                type="button"
                className={`gnew-chip${whoJoins === option ? " is-on" : ""}`}
                onClick={() => setWhoJoins(option)}
              >
                {option === "المسار" ? "أي حد في المسار" : option}
              </button>
            ))}
          </div>
        </div>

        <div className="gnew-block">
          <span className="gnew-label">مين يكتب</span>
          <div className="gnew-chips">
            {["الكل", "بلينك", "بدعوة بس"].map((option) => (
              <button
                key={option}
                type="button"
                className={`gnew-chip${whoWrites === option ? " is-on" : ""}`}
                onClick={() => setWhoWrites(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="gnew-block">
          <span className="gnew-label">قواعد المجموعة</span>
          <div className="gnew-chips">
            {rules.map((rule) => (
              <span key={rule} className="gnew-chip is-on">{rule}</span>
            ))}
            <input
              className="gnew-rule"
              value={draftRule}
              onChange={(event) => setDraftRule(event.target.value)}
              placeholder="قاعدة جديدة"
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                const clean = draftRule.trim();
                if (!clean) return;
                setRules((prev) => [...prev, clean]);
                setDraftRule("");
              }}
            />
            <button
              type="button"
              className="gnew-chip gnew-chip--ghost"
              onClick={() => {
                const clean = draftRule.trim();
                if (!clean) return;
                setRules((prev) => [...prev, clean]);
                setDraftRule("");
              }}
            >
              + قاعدة
            </button>
          </div>
        </div>
      </section>

      <div className="gnew-summary">{`كده المجموعة هتطلع: ${summary}`}</div>

      <div className="gnew-foot">
        <span className="gnew-foot__hint">المجموعة بتظهر لكل اللي في المسار، وتقدر تقفلها وقت ما تحب.</span>
        <button className="btn btn--primary gnew-foot__cta" type="submit">
          اعمل المجموعة
        </button>
      </div>
    </form>
  );
}
