import Link from "next/link";
import { ar, countAr, nouns } from "@/lib/format";

export type LanguageCard = {
  id: string;
  slug: string;
  name: string;
  code: string;
  summary: string | null;
  stageCount: number;
  sourceCount: number;
  types: string[];
  active: boolean;
  progress: number;
  stageOrd: number | null;
};

const TYPE_LABEL: Record<string, string> = {
  video_playlist: "فيديو",
  course: "كورس",
  book: "كتاب",
  article: "مقال",
  exercise: "تمارين",
};

export function LanguagesView({ cards, initialQuery = "" }: { cards: LanguageCard[]; initialQuery?: string }) {
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">لغات</h1>
        <p className="page-sub">
          {cards.length
            ? `${countAr(cards.length, { one: "لغة", two: "لغتين", few: "لغات", many: "لغة" })} · اختار لغتك وابدأ من مستواك`
            : "لسه مفيش لغات"}
        </p>
      </div>

      {cards.length ? (
        <div className="lang-grid">
          {cards.map((card) => (
            <article key={card.id} className={`lang-card${card.active ? " is-active" : ""}`}>
              <div className="lang-card__top">
                <span className="lang-card__badge">{card.code}</span>
                <h2 className="lang-card__name">{card.name}</h2>
              </div>

              <p className="lang-card__meta">
                {`${countAr(card.stageCount, nouns.stage)} · ${countAr(card.sourceCount, nouns.source)}`}
              </p>

              {card.summary ? <p className="lang-card__summary">{card.summary}</p> : null}

              {card.types.length ? (
                <p className="lang-card__types">{card.types.map((t) => TYPE_LABEL[t] ?? t).join(" · ")}</p>
              ) : null}

              <div className="lang-card__bar">
                <span style={{ width: `${card.progress}%` }} />
              </div>

              <div className="lang-card__foot">
                <Link className={`btn${card.active ? " btn--primary" : ""}`} href={`/app/track?track=${card.slug}`}>
                  {card.active ? `كمل المرحلة ${ar(card.stageOrd ?? 1)}` : "افتح المسار"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش لغات متاحة لسه</p>
          <p className="empty-box__body">أول ما تتضاف لغات في قاعدة البيانات، هتلاقيها هنا.</p>
        </div>
      )}

      <div className="suggest">
        <span>مش لاقي لغة؟ اقترحها واحنا نضيفها بمسار كامل.</span>
        <button className="btn btn--sm" type="button">
          اقترح لغة
        </button>
      </div>
    </>
  );
}
