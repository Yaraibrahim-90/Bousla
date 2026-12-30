import { TracksView, type TrackCard } from "@/components/TracksView";
import { getActiveEnrollment, getFields, getStageProgress, getStages, getTracks, getTrackStats, requireUser } from "@/lib/data";

export default async function TracksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const { supabase, user } = await requireUser();
  const [tracks, fields, enrollment] = await Promise.all([
    getTracks(supabase),
    getFields(supabase),
    getActiveEnrollment(supabase, user.id),
  ]);
  const fieldName = new Map(fields.map((f) => [f.id, f.name_ar]));

  // The enrolled track carries real stage states and progress; the rest are plain.
  let activeStages: { id: string; name_ar: string }[] = [];
  let doneCount = 0;
  let currentStageId: string | null = null;
  if (enrollment) {
    const [stages, progress] = await Promise.all([
      getStages(supabase, enrollment.track_id),
      getStageProgress(supabase, enrollment.id),
    ]);
    activeStages = stages.map((s) => ({ id: s.id, name_ar: s.name_ar }));
    doneCount = progress.filter((p) => p.status === "done").length;
    currentStageId = enrollment.current_stage_id ?? null;
  }
  const cards: TrackCard[] = [];
  for (const t of tracks) {
    const stats = await getTrackStats(supabase, t.id);
    const active = enrollment?.track_id === t.id;
    const list = active ? activeStages : stats.stages.slice(0, 5).map((s) => ({ id: s.id, name_ar: s.name_ar }));
    cards.push({
      id: t.id,
      slug: t.slug,
      name: fieldName.get(t.field_id) ?? t.name_ar,
      stageCount: stats.stageCount,
      sourceCount: stats.sourceCount,
      hours: Math.round((stats.minutes || 0) / 60),
      stages: list.slice(0, 5).map((s) => ({
        name: s.name_ar,
        state: !active
          ? "next"
          : activeStages.findIndex((x) => x.id === s.id) < doneCount
            ? "done"
            : s.id === currentStageId
              ? "now"
              : "next",
      })),
      active,
      progress: active && activeStages.length ? Math.round((doneCount / activeStages.length) * 100) : 0,
      icon: fields.find((f) => f.id === t.field_id)?.icon ?? null,
      allFree: stats.allFree,
    });
  }

  const query = (q ?? "").trim();
  const shown = query ? cards.filter((c) => c.name.includes(query)) : cards;

  return <TracksView cards={shown} initialQuery={query} />;
}
