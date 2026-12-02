import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import SourceShop, { type Src } from "@/components/SourceShop";
import { getStage } from "@/lib/catalog";
import { supabaseServer } from "@/lib/supabase/server";
import Bidi from "@/components/Bidi";

type Row = { id: string; type: Src["type"]; title: string; language: "ar" | "en"; why: string; parts: unknown; meta?: Record<string, unknown> };

export default async function Sources({ params }: { params: Promise<{ field: string; stage: string }> }) {
  const { field, stage } = await params;
  const st = await getStage(field, Number(stage));
  if (!st) notFound();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const [{ data: rows }, { data: ch }] = await Promise.all([
    sb.from("sources").select("*").eq("course_id", st.course_id ?? "00000000-0000-0000-0000-000000000000").order("created_at"),
    sb.from("stage_choices").select("source_ids").eq("user_id", user!.id).eq("stage_key", st.id).maybeSingle(),
  ]);
  const sources: Src[] = ((rows ?? []) as Row[]).map((r) => {
    const parts = Array.isArray(r.parts) ? (r.parts as { minutes?: number; title?: string; videoId?: string }[]) : [];
    const m = r.meta ?? {};
    return {
      id: r.id, type: r.type, title: r.title, language: r.language, why: r.why, count: parts.length,
      minutes: parts.reduce((s, p) => s + (p.minutes ?? 0), 0),
      level: m.level as Src["level"], can_do: (m.can_do as string) || undefined, channel: m.channel as string | undefined,
      views: m.views as number | undefined, likes: m.likes as number | undefined,
      firstVideoId: parts[0]?.videoId, learn: parts.slice(0, 3).map((p) => (p.title ?? "").slice(0, 60)).filter(Boolean),
    };
  });
  return (
    <>
      <BackButton href={`/path/${field}`} />
      <h1 style={{ fontSize: 24 }}>مصادر المرحلة {stage}</h1>
      <p className="muted" style={{ margin: 0 }}><Bidi text={st.name} /></p>
      <SourceShop stageKey={st.id} detailBase={`/path/${field}/${stage}/sources`} nextHref={`/path/${field}/${stage}/tune`} sources={sources} initial={ch?.source_ids ?? []} />
    </>
  );
}
