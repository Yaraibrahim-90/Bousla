import Link from "next/link";
import { requireUser } from "@/lib/data";
import { ar, countAr } from "@/lib/format";

type Shape = "burst" | "hex" | "pent" | "star" | "shield" | "diamond" | "oct";

const SHAPES: Shape[] = ["star", "pent", "hex", "burst", "diamond", "oct", "shield"];
const TONES = ["orange", "teal"] as const;

const NOUN_BADGE = { one: "شارة", two: "شارتين", few: "شارات", many: "شارة" };

export default async function BadgesPage() {
  const { supabase, user } = await requireUser();

  const { data: catalogRows } = await supabase
    .from("badges")
    .select("id,code,name_ar,description_ar")
    .order("created_at", { ascending: true });
  const catalog = (catalogRows ?? []) as { id: string; code: string; name_ar: string; description_ar: string | null }[];

  const { data: grantRows } = await supabase
    .from("user_badges")
    .select("badge_id,granted_at")
    .eq("user_id", user.id);
  const grants = (grantRows ?? []) as { badge_id: string; granted_at: string | null }[];
  const grantedIds = new Set(grants.map((g) => g.badge_id));

  const earned = catalog.filter((b) => grantedIds.has(b.id));
  const pct = catalog.length ? Math.round((earned.length / catalog.length) * 100) : 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">شاراتك</h1>
        <p className="page-sub">كل شارة بشكلها ولونها — وبتتعلّق لوحدها</p>
      </div>

      <section className="bdg-hero">
        <div className="bdg-hero__copy">
          <h2 className="bdg-hero__title">
            {catalog.length
              ? earned.length
                ? `عندك ${countAr(earned.length, NOUN_BADGE)} من ${ar(catalog.length)}`
                : `لسه مفيش شارات من ${ar(catalog.length)}`
              : "لسه مفيش شارات متعرّفة"}
          </h2>
          <p className="bdg-hero__sub">كل شارة بتتعلّق لوحدها لما تعمل الحاجة بتاعتها.</p>
        </div>
        <div className="bdg-hero__meter">
          <span className="bdg-hero__spark" aria-hidden="true" />
          <span className="bdg-hero__bar">
            <span style={{ width: `${pct}%` }} />
          </span>
        </div>
      </section>

      {catalog.length ? (
        <div className="bdg-grid">
          {catalog.map((badge, i) => {
            const on = grantedIds.has(badge.id);
            const shape = SHAPES[i % SHAPES.length];
            const tone = TONES[i % TONES.length];
            return (
              <Link
                key={badge.id}
                className={`bdg-card${on ? " bdg-card--on" : " bdg-card--off"}`}
                href={`/app/me/share?badge=${encodeURIComponent(badge.code)}`}
              >
                {on ? <span className="bdg-card__no">{ar(i + 1)}</span> : null}
                <span className={`bdg-shape bdg-shape--${shape} bdg-shape--${on ? tone : "off"}`}>
                  <span className="bdg-shape__mark">★</span>
                </span>
                <span className="bdg-card__name">{badge.name_ar}</span>
                <span className="bdg-card__desc">{badge.description_ar ?? ""}</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-box" style={{ marginTop: 14 }}>
          <p className="empty-box__title">لسه مفيش شارات</p>
          <p className="empty-box__body">الشارات بتتعرّف من لوحة التحكم، وأول ما تتضاف هتظهر هنا لوحدها.</p>
        </div>
      )}

      <div className="bdg-foot">
        <p className="bdg-foot__note">تدوس على أي شارة — كارت جاهز تنشره على السوشيال على طول.</p>
        <span className="pill pill--dashed">مفيش اختيار ولا تعديل</span>
      </div>
    </div>
  );
}
