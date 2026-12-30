import Link from "next/link";
import { OnboardingHead } from "@/components/OnboardingHead";
import { QUESTIONS } from "@/content/onboarding";
import { createClient } from "@/lib/supabase/server";
import { getFields } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

/* Short Arabic labels for the field tags, used on the reason chips. */
const TAG_LABEL: Record<string, string> = {
  "data-analysis": "بيانات وأرقام",
  python: "كود وخطوات",
  uiux: "شكل وتجربة",
  "digital-marketing": "ناس ومحتوى",
  ai: "موديلات ذكاء",
};

export default async function RecommendPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string }>;
}) {
  const { a } = await searchParams;
  const picks = (a ?? "").split(",").map((v) => Number(v));

  /* The tags the five answers point at, in order. Nothing is stored. */
  const chosen: string[] = [];
  picks.forEach((p, i) => {
    const opt = QUESTIONS[i]?.options[p];
    if (opt) opt.tags.forEach((t) => { if (!chosen.includes(t)) chosen.push(t); });
  });

  const supabase = await createClient();
  const fields = await getFields(supabase);

  /* A field matches an answer tag when the tag is one of the field's own tags,
     or when it names the field: the answer tags use slugs (data-analysis) and
     the field carries a slug and a name (data-analysis-from-zero, تحليل البيانات). */
  const keysOf = (f: { slug: string; name_ar: string; tags?: string[] | null }) =>
    [f.slug, f.name_ar, ...((f.tags ?? []) as string[])].map((k) => k.trim().toLowerCase());

  const scored = fields
    .map((f) => {
      const keys = keysOf(f);
      const hit = chosen.filter((t) =>
        keys.some((k) => k === t.toLowerCase() || k.includes(t.toLowerCase())),
      );
      const pct = chosen.length ? Math.round((100 * hit.length) / chosen.length) : 0;
      return { field: f, pct, hit };
    })
    .filter((x) => x.pct > 0)
    .sort((x, y) => y.pct - x.pct || x.field.sort - y.field.sort)
    .slice(0, 3);

  /* no tag match yet: show the fields that do exist rather than an empty box */
  const shown = scored.length
    ? scored
    : fields.slice(0, 3).map((field) => ({ field, pct: 0, hit: [] as string[] }));

  return (
    <main className="site">
      <OnboardingHead />

      <h1 className="rec__title">
        {scored.length ? `رشحناك ${countAr(scored.length, nouns.field)}` : "المجالات المتاحة دلوقتي"}
      </h1>

      {shown.length > 0 ? (
        <div className={`rec__grid${shown.length === 1 ? " rec__grid--one" : ""}`}>
          {shown.map(({ field, pct, hit }, i) => (
            <article key={field.id} className="rcard">
              <div className="rcard__head">
                <h2 className="rcard__name">{field.name_ar}</h2>
                {pct > 0 ? <span className="rcard__pct">{pct}%</span> : null}
              </div>
              {pct > 0 ? (
                <div className="rcard__bar">
                  <span style={{ width: `${pct}%` }} />
                </div>
              ) : null}
              <div className="rcard__chips">
                {hit.slice(0, 2).map((t) => (
                  <span key={t} className="rcard__chip">
                    {TAG_LABEL[t] ?? t}
                  </span>
                ))}
              </div>
              <Link
                href={`/app/track?track=${field.slug}`}
                className={`btn rcard__btn ${i === 0 ? "btn--primary" : ""}`}
              >
                جرّب ٣ أيام الأول
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="rec__empty">
          <p className="rec__empty-title">مفيش مجالات متاحة لسه</p>
          <p className="rec__empty-body">
            أول ما تتضاف مجالات في قاعدة البيانات، هتلاقي هنا ترشيح على قد إجاباتك.
          </p>
        </div>
      )}

      <div className="rec__note">
        ده ترشيح مش حكم. مش هتخليك تلزم نفسك بشهور من غير ما تجرب ٣ أيام، حوالي ساعة في اليوم، وبعدها إنت اللي تقرر.
      </div>

      <Link href="/onboarding/q/1" className="rec__again">
        أعد الأسئلة
      </Link>
    </main>
  );
}
