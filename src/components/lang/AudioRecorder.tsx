"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import { submitLangProjectAction } from "@/app/actions/lang";

type State = { error?: string; ok?: boolean };

export function AudioRecorder({ stageId, back }: { stageId: string; back: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(submitLangProjectAction, {});
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function putFile(file: File) {
    const target = fileInput.current;
    if (target) {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      target.files = transfer.files;
    }
    setFileName(file.name);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
  }

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      chunks.current = [];
      media.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      media.onstop = () => {
        const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
        putFile(new File([blob], `recording-${Date.now()}.webm`, { type: blob.type || "audio/webm" }));
        stream.getTracks().forEach((track) => track.stop());
      };
      media.start();
      recorder.current = media;
      setRecording(true);
      setSeconds(0);
      timer.current = setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      setError("المتصفح مش سامح بالميكروفون — اسمح له من إعدادات المتصفح، أو ارفع تسجيل من موبايلك.");
    }
  }

  function stop() {
    recorder.current?.stop();
    setRecording(false);
    if (timer.current) clearInterval(timer.current);
  }

  function clearClip() {
    if (fileInput.current) fileInput.current.value = "";
    setFileName(null);
    setSeconds(0);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
  }

  return (
    <form action={formAction} className="lng-rec">
      <input type="hidden" name="stageId" value={stageId} />
      <input type="hidden" name="back" value={back} />
      <input ref={fileInput} type="file" name="audio" accept="audio/*" hidden onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) {
          setFileName(file.name);
          setPreview((old) => {
            if (old) URL.revokeObjectURL(old);
            return URL.createObjectURL(file);
          });
        }
      }} />

      {preview ? (
        <>
          <p className="lng-rec__title">تسجيلك جاهز</p>
          <audio controls src={preview} style={{ width: "100%" }} />
          <p className="lng-rec__note">{fileName}</p>
          <div className="lng-actions__btns" style={{ marginTop: 4 }}>
            <button className="btn btn--sm" type="button" onClick={clearClip}>
              سجّل تاني
            </button>
            <button className="btn btn--primary btn--sm" type="submit" disabled={pending}>
              {pending ? "بيترفع..." : "سلّم المشروع"}
            </button>
          </div>
        </>
      ) : (
        <>
          <button
            className="lng-rec__mic"
            type="button"
            onClick={recording ? stop : start}
            aria-label={recording ? "وقف التسجيل" : "ابدأ التسجيل"}
          >
            {recording ? "■" : "🎙"}
          </button>
          <p className="lng-rec__title">{recording ? `بيسجّل… ${seconds} ثانية` : "دوس وسجّل دقيقة"}</p>
          <p className="lng-rec__note">
            {recording ? "دوس تاني عشان توقف." : "تقدر تعيد التسجيل زي ما تحب قبل التسليم."}
          </p>
          <label className="btn btn--sm" style={{ cursor: "pointer" }}>
            أو ارفع تسجيل من موبايلك
            <input
              type="file"
              accept="audio/*"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) putFile(file);
              }}
            />
          </label>
        </>
      )}

      {state.error ? <p className="lng-note" style={{ color: "#a3271b" }}>{state.error}</p> : null}
      {error ? <p className="lng-note" style={{ color: "#a3271b" }}>{error}</p> : null}
    </form>
  );
}
