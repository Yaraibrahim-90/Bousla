"use client";

import { useActionState, useState } from "react";
import { submitProjectAction, type ActionResult } from "@/app/actions/study";
import { FileField } from "@/components/FileField";

const initial: ActionResult = {};

type Mode = "link" | "file" | "video" | "text";

const MODES: { key: Mode; label: string }[] = [
  { key: "link", label: "لينك" },
  { key: "file", label: "ملف" },
  { key: "video", label: "فيديو" },
  { key: "text", label: "نص" },
];

export function SubmitForm({ stageId }: { stageId: string }) {
  const [state, formAction, pending] = useActionState(submitProjectAction, initial);
  const [mode, setMode] = useState<Mode>("link");

  const urlMode = mode === "link" || mode === "video";

  return (
    <form action={formAction} className="sub-form">
      <input type="hidden" name="stageId" value={stageId} />
      <input type="hidden" name="mode" value={mode} />

      <div className="sub-tabs">
        {MODES.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`sub-tab${mode === item.key ? " is-on" : ""}`}
            onClick={() => setMode(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {urlMode ? (
        <div className="sub-field">
          <label className="sub-label" htmlFor="link">
            {mode === "video" ? "حط لينك الفيديو" : "حط اللينك"}
          </label>
          <input
            className="input"
            id="link"
            name="link"
            type="url"
            placeholder="https://github.com/..."
            required
          />
          <p className="sub-hint">
            ينفع GitHub أو Figma أو Google Drive أو Notion — أي لينك بيتفتح.
          </p>
        </div>
      ) : null}

      {mode === "file" ? (
        <div className="sub-field">
          <label className="sub-label" htmlFor="file">
            ارفع ملف المشروع
          </label>
          <FileField id="file" name="file" accept="image/*,.pdf,.zip,.ipynb,.csv,.xlsx,.docx" />
          <p className="sub-hint">صورة، PDF، أو ملف مضغوط — لحد ٨ ميجا.</p>
        </div>
      ) : null}

      <div className="sub-field">
        <label className="sub-label" htmlFor="note">
          {mode === "text" ? "اكتب شغلك" : "جمل عن اللي عملته"}
        </label>
        <textarea
          className="textarea sub-textarea"
          id="note"
          name="note"
          required={mode === "text"}
          placeholder="شيئًا فكّر، وعوّضت القيم الناقصة بالمتوسط..."
        />
      </div>

      {state.error ? <div className="form-error">{state.error}</div> : null}

      <button className="btn btn--primary sub-go" type="submit" disabled={pending}>
        {pending ? "بنرفع..." : "سلّم المشروع"}
      </button>
    </form>
  );
}
