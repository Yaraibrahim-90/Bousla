import Link from "next/link";
import { redirect } from "next/navigation";
import { BackButton } from "@/components/ui";
import Bidi from "@/components/Bidi";
import { listFields } from "@/lib/catalog";
import { rank, type QOption } from "@/lib/quiz";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Results() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const [{ data: res }, { data: os }, fields] = await Promise.all([
    sb.from("discovery_results").select("answers,scores").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    sb.from("quiz_options").select("id,question_id,text,scores"),
    listFields("tech"),
  ]);
  if (!res) redirect("/tech/questions");
  const pub = fields.filter((f) => f.published);
  const ranked = rank(res.scores as Record<string, number>, (os ?? []) as QOption[], res.answers as string[], pub.map((f) => f.slug));
  return (
    <>
      <BackButton href="/tech" />
      <h1 style={{ fontSize: 26 }}>رشحنالك {ranked.length > 1 ? `${ranked.length} مجالات` : "مجال"}</h1>
      {ranked.length === 0 ? <div className="card card-dashed">لسه مفيش مجال متاح بيتطابق مع إجاباتك. عندنا مجالات قليلة دلوقتي، وبنزودها.</div> : null}
      {ranked.map((r, i) => {
        const f = pub.find((x) => x.slug === r.slug)!;
        return (
          <div key={r.slug} className={i === 0 ? "card card-selected" : "card"} style={{ display: "flex", flexDirection: "column", gap: 8, borderRadius: 20 }}>
            <div className="row" style={{ justifyContent: "space-between" }}><b style={{ fontSize: 19 }}><Bidi text={f.title} /></b><b style={{ fontSize: 18, color: "var(--teal)" }}>{r.pct}%</b></div>
            <div style={{ height: 10, border: "2px solid var(--ink)", borderRadius: 6, background: "var(--line)", overflow: "hidden" }}><div style={{ width: `${r.pct}%`, height: "100%", background: "var(--teal)" }} /></div>
            {f.blurb ? <span style={{ fontSize: 14 }}>{f.blurb}</span> : null}
            {r.reasons.length ? <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{r.reasons.map((t) => <span key={t} style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", border: "1.5px solid var(--ink)", borderRadius: 8, background: "var(--teal-soft)" }}>{t}</span>)}</div> : null}
            <Link href={`/tech/taster/${f.slug}`} className="btn" style={{ height: 46, fontSize: 16 }}>جرّب 3 أيام الأول</Link>
          </div>
        );
      })}
      <div className="card card-dashed" style={{ fontSize: 13, lineHeight: 1.7 }}>ده ترشيح مش حكم. مش هنخليك تلتزم بشهور من غير ما تجرّب: 3 أيام، حوالي ساعة في اليوم، وبعدها إنت اللي تقرر.</div>
      <Link href="/tech/questions" className="btn btn-ghost">أعد الأسئلة</Link>
    </>
  );
}
