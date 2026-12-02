"use client";
import { useEffect, useState } from "react";

export default function ShareBox({ path, text }: { path: string; text: string }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setUrl(window.location.origin + path); }, [path]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="card" style={{ borderStyle: "dashed", display: "flex", alignItems: "center", gap: 10 }}>
        <span dir="ltr" style={{ flex: 1, fontSize: 13, color: "var(--muted)", textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url}</span>
        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* مفيش صلاحية */ } }} style={{ all: "unset", cursor: "pointer", fontWeight: 800, fontSize: 13, color: "var(--teal)" }}>{copied ? "اتنسخ ✓" : "انسخ"}</button>
      </div>
      <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer">ابعت على واتساب</a>
    </div>
  );
}
