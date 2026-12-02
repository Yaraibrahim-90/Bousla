import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import SourceShop, { type Src } from "@/components/SourceShop";
import Bidi from "@/components/Bidi";
import { stageInfo } from "@/lib/catalog";
import { supabaseServer } from "@/lib/supabase/server";

type Row = { id: string; type: Src["type"]; title: string; language: "ar" | "en"; why: string; parts: unknown; meta?: Record<string, unknown> };

export default async function Course({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const sb = await supabaseServer();
  const { data: c } = await sb.from("courses").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const [{ data: rows }, { data: st }] = await Promise.all([
    sb.from("sources").select("*").eq("course_id", id).order("created_at"),
    sb.from("stages").select("key").eq("course_id", id),
  ]);
  const used = (await Promise.all((st ?? []).map((s) => stageInfo(s.key as string)))).filter((x): x is NonNullable<typeof x> => !!x);
  const first = used[0];
  const stageKey = (st ?? [])[0]?.key as string | undefined;
  const { data: { user } } = await sb.auth.getUser();
  const { data: ch } = stageKey ? await sb.from("stage_choices").select("source_ids").eq("user_id", user!.id).eq("stage_key", stageKey).maybeSingle() : { data: null };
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
      <BackButton href={c.section === "tech" ? "/tech?tab=courses" : "/languages?tab=courses"} />
      <h1 style={{ fontSize: 24 }}><Bidi text={c.title} /></h1>
      {used.length ? (
        <div className="chips">
          {used.map((u) => <Link key={u.base} href={u.base} className="chip" aria-pressed="false" style={{ fontSize: 13 }}><Bidi text={`${u.fieldTitle} · ${u.name}`} /></Link>)}
        </div>
      ) : null}
      {first && stageKey ? (
        <SourceShop stageKey={stageKey} detailBase={`${first.base}/sources`} nextHref={`${first.base}/tune`} sources={sources} initial={ch?.source_ids ?? []} />
      ) : <div className="card card-dashed">الكورس ده لسه مش مربوط بمسار.</div>}
    </>
  );
}
