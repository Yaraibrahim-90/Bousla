import Link from "next/link";
import { notFound } from "next/navigation";
import { SourcesPicker, type SourceOption } from "@/components/SourcesPicker";
import { getProfile, getSourceParts, getStageById, getStageSources, getTrackById, requireUser } from "@/lib/data";
import { ar, countAr, LANG_LABEL, nouns, shortMinutes, SOURCE_TYPE_LABEL } from "@/lib/format";

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match =
    url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export default async function StageSourcesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const stage = await getStageById(supabase, id);
  if (!stage) notFound();

  const track = await getTrackById(supabase, stage.track_id);
  const links = await getStageSources(supabase, stage.id);
  const profile = await getProfile(supabase, user.id);

  const options: SourceOption[] = [];
  for (const link of links) {
    if (!link.source) continue;
    const parts = await getSourceParts(supabase, link.source_id);
    const meta = [
      SOURCE_TYPE_LABEL[link.source.type] ?? link.source.type,
      LANG_LABEL[link.source.lang],
      link.source.level ?? "",
      shortMinutes(link.source.total_minutes),
      parts.length ? countAr(parts.length, nouns.part) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    options.push({
      sourceId: link.source_id,
      title: link.source.title_ar,
      meta,
      isDefault: link.is_default,
      type: link.source.type,
      lang: link.source.lang,
      isFree: link.source.is_free,
      level: link.source.level ?? null,
      minutes: link.source.total_minutes ?? 0,
      partCount: parts.length,
      parts: parts.map((part) => ({ ord: part.ord, title: part.title, minutes: part.minutes ?? null })),
      videoId: parts.find((part) => part.video_id)?.video_id ?? videoIdFromUrl(link.source.url),
      description: null,
      provider: link.source.provider ?? null,
    });
  }

  return (
    <div className="page">
      <SourcesPicker
        stageId={stage.id}
        stageOrd={stage.ord}
        stageName={stage.name_ar}
        trackName={track?.name_ar ?? ""}
        why={stage.outcome_ar ?? stage.why_ar ?? null}
        dailyMinutes={profile?.daily_minutes ?? 30}
        sources={options}
      />

      <div className="suggest">
        <span>مش لاقي مصدر كويس؟ اقترح واحد</span>
        <Link className="btn btn--sm" href={`/app/suggest?kind=source&stage=${stage.id}`}>
          اقترح مصدر
        </Link>
      </div>
    </div>
  );
}
