import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BackButton } from "@/components/ui";
import { getStage } from "@/lib/catalog";
import { daysFor, loadStageData, planFor } from "@/lib/plan-data";
import { toWeeks } from "@/lib/pacing";
import Bidi from "@/components/Bidi";
import { ChallengeFromStage } from "@/components/ChallengeForms";

export default async function Plan({ params }: { params: Promise<{ field: string; stage: string }> }) {
  const { field, stage } = await params;
  const st = await getStage(field, Number(stage));
  if (!st) notFound();
  const { sb, uid, sources, plan } = await loadStageData(st.id);
  if (!sources.length) redirect(`/path/${field}/${stage}/sources`);
  if (!plan) redirect(`/path/${field}/${stage}/tune`);
  const days = planFor(sources, plan);
  const weeks = toWeeks(days);
  const { data: done } = await sb.from("progress").select("item_key").eq("user_id", uid).like("item_key", `${st.id}:d%`);
  const doneSet = new Set((done ?? []).map((d) => d.item_key));
  const dayDone = (n: number, keys: string[]) => keys.length > 0 && keys.every((k) => doneSet.has(`${st.id}:${k}`));
  const firstOpen = days.find((d) => !dayDone(d.n, d.tasks.map((t) => t.key)))?.n;
  const sub = plan.mode === "daily" ? `${plan.minutes_per_day} دقيقة يوميًا` : `هدفك ${Math.round(daysFor(sources, plan) / 5)} أسابيع`;
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <BackButton href={`/path/${field}/${stage}/tune`} />
        <Link href={`/path/${field}/${stage}/adjust`} className="chip" aria-pressed="false">تعديل</Link>
      </div>
      <h1 style={{ fontSize: 24 }}><Bidi text={st.name} /></h1>
      <ChallengeFromStage stageKey={st.id} stageName={st.name} />
      <p className="muted" style={{ margin: 0 }}>{weeks.length} أسابيع · {sub} · 5 أيام في الأسبوع</p>
      {weeks.map((w, wi) => (
        <details key={wi} className="card" open={w.some((d) => d.n === firstOpen) || (wi === 0 && !firstOpen)}>
          <summary style={{ fontWeight: 800, cursor: "pointer" }}>الأسبوع {wi + 1}</summary>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            {w.map((d) => {
              const ok = dayDone(d.n, d.tasks.map((t) => t.key));
              return (
                <Link key={d.n} href={`/path/${field}/${stage}/day/${d.n}`} className="row" style={{ justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid var(--line)", opacity: ok ? 0.55 : 1 }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <b>{ok ? "✓ " : ""}يوم {d.n}{d.n === firstOpen ? " · النهاردة" : ""}</b>
                    <span className="chips" style={{ gap: 4 }}>{[...new Set(d.tasks.map((t) => t.kind))].map((k) => <span key={k} className="chip" style={{ minHeight: 0, padding: "2px 10px", fontSize: 12 }}>{k}</span>)}</span>
                  </span>
                  <span className="muted" style={{ fontSize: 13 }}>{d.minutes} د</span>
                </Link>
              );
            })}
          </div>
        </details>
      ))}
    </>
  );
}
