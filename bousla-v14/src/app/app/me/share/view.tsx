"use client";

import Link from "next/link";
import { useState } from "react";
import { ar } from "@/lib/format";

type Kind = "streak" | "stage" | "cert";
type Tone = "white" | "orange" | "teal" | "peach";

const TONES: { id: Tone; label: string; bg: string; ink: string }[] = [
  { id: "white", label: "أبيض", bg: "#ffffff", ink: "#33200f" },
  { id: "orange", label: "برتقالي", bg: "#f28c28", ink: "#33200f" },
  { id: "teal", label: "تركواز", bg: "#e6f5f2", ink: "#33200f" },
  { id: "peach", label: "خوخي", bg: "#ffe2b8", ink: "#33200f" },
];

export function ShareView(props: {
  name: string;
  trackName: string;
  stageName: string;
  stagesDone: number;
  stagesTotal: number;
  streak: number;
  dots: boolean[];
}) {
  const [kind, setKind] = useState<Kind>("streak");
  const [tone, setTone] = useState<Tone>("white");
  const [copied, setCopied] = useState(false);
  const t = TONES.find((x) => x.id === tone) ?? TONES[0];

  const certReady = props.stagesTotal > 0 && props.stagesDone === props.stagesTotal;
  const headline =
    kind === "streak" ? (props.streak ? ar(props.streak) : "لسه") : kind === "stage" ? ar(props.stagesDone) : certReady ? "✓" : "لسه";
  const caption =
    kind === "streak" ? "أيام متواصلة" : kind === "stage" ? "مراحل خلصتها" : "شهادة مسار";
  const footNote =
    kind === "streak"
      ? props.streak
        ? "من غير ما تكسر ولا يوم"
        : "أول يوم هيتكتب هنا"
      : kind === "stage"
      ? props.stagesTotal
        ? `من ${ar(props.stagesTotal)} في ${props.trackName}`
        : "لسه مفيش مراحل"
      : certReady
      ? `${props.trackName} — خلصتها كاملة`
      : `${props.trackName} — لسه مكملتش`;

  const link = "https://bousla-flax.vercel.app/app/me/share";
  const waText = encodeURIComponent(`${props.name ? props.name + " — " : ""}${caption} على بوصلة: ${link}`);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">شارك إنجازك</h1>
        <p className="page-sub">كارت جاهز تنشره على السوشيال</p>
      </div>

      <div className="shr-wrap">
        <div className="shr-main">
          <section className="shr-card">
            <h2 className="shr-card__title">الكارت ده عن إيه</h2>
            <div className="shr-chips">
              <button type="button" className={`shr-chip${kind === "streak" ? " shr-chip--on" : ""}`} onClick={() => setKind("streak")}>
                ستريك
              </button>
              <button type="button" className={`shr-chip${kind === "stage" ? " shr-chip--on" : ""}`} onClick={() => setKind("stage")}>
                مرحلة خلصتها
              </button>
              <button type="button" className={`shr-chip${kind === "cert" ? " shr-chip--on" : ""}`} onClick={() => setKind("cert")}>
                شهادة مسار
              </button>
            </div>
            <p className="shr-card__note">الكارت بيتغيّر لوحده أول ما تختار حاجة — مش لازم تعمله بنفسك.</p>
          </section>

          <section className="shr-card">
            <h2 className="shr-card__title">اللون</h2>
            <div className="shr-swatches">
              {TONES.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-label={x.label}
                  className={`shr-swatch${tone === x.id ? " shr-swatch--on" : ""}`}
                  style={{ background: x.bg }}
                  onClick={() => setTone(x.id)}
                />
              ))}
            </div>
          </section>

          <section className="shr-card shr-card--grow">
            <h2 className="shr-card__title">انشره فين</h2>
            <div className="shr-actions">
              <button className="btn btn--primary btn--block" type="button" disabled>
                استرجاع ستوري
              </button>
              <a className="btn btn--block" href={`https://wa.me/?text=${waText}`} target="_blank" rel="noreferrer">
                واتساب
              </a>
              <button className="btn btn--block" type="button" onClick={copy}>
                {copied ? "اتنسخ ✓" : "انسخ اللينك"}
              </button>
              <button className="btn btn--block" type="button" disabled>
                نزّل الصورة
              </button>
            </div>
            <p className="shr-note">
              اللينك بيفتح صفحة فيها شهادتك واسم المسار — أي حد يشوفها يعرف خلصت إيه.
            </p>
            <p className="shr-note shr-note--dim">
              ستوري وتنزيل الصورة محتاجين تصدير صورة من الكارت — مش مبنيين لسه، عشان كده الزراير مقفولة.
            </p>
          </section>
        </div>

        <div className="shr-preview">
          <div className="shr-ticket" style={{ background: t.bg, color: t.ink }}>
            <div className="shr-ticket__brand">
              <span className="shr-ticket__logo">بوصلة</span>
              <span className="shr-ticket__dot" aria-hidden="true" />
            </div>
            <span className="shr-ticket__name">{props.name}</span>
            <span className="shr-ticket__num">{headline}</span>
            <span className="shr-ticket__cap">{caption}</span>
            <span className="shr-ticket__sub">{footNote}</span>
            {kind === "streak" ? (
              <span className="shr-ticket__dots">
                {props.dots.map((on, i) => (
                  <span key={i} className={`shr-ticket__dotline${on ? " shr-ticket__dotline--on" : ""}`} />
                ))}
              </span>
            ) : null}
            <span className="shr-ticket__foot">
              بيتعلم {props.trackName || "مسار جديد"} على بوصلة
              <br />
              bousla-flax.vercel.app
            </span>
          </div>
          <Link className="btn btn--block" href="/app/me/certificate">
            شوف شهادتك
          </Link>
        </div>
      </div>
    </div>
  );
}
