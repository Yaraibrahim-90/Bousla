import { TracksView, type TrackCard } from "@/components/TracksView";
import { coverUrl } from "@/lib/covers";
import { getActiveEnrollment, getFields, getStageProgress, getStages, getTracks, getTrackStats, requireUser } from "@/lib/data";

export default async function TracksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const { q, tab } = await searchParams;
  const activeTab: "tracks" | "courses" = tab === "courses" ? "courses" : "tracks";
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
  /* one round trip: the enrolled track's stages, every track's stats, and the course list */
  const [stagePair, allStats, courseQuery] = await Promise.all([
    enrollment
      ? Promise.all([getStages(supabase, enrollment.track_id), getStageProgress(supabase, enrollment.id)])
      : Promise.resolve([[] as { id: string; name_ar: string }[], [] as { stage_id: string; status: string }[]]),
    Promise.all(tracks.map((t) => getTrackStats(supabase, t.id))),
    supabase
      .from("courses")
      .select("id, title_ar, summary_ar, level, cover_url, course_sources(source_id)")
      .eq("is_published", true)
      .order("sort", { ascending: true }),
  ]);
  if (enrollment) {
    const [stages, progress] = stagePair as [{ id: string; name_ar: string }[], { stage_id: string; status: string }[]];
    activeStages = stages.map((s) => ({ id: s.id, name_ar: s.name_ar }));
    doneCount = progress.filter((p) => p.status === "done").length;
    currentStageId = enrollment.current_stage_id ?? null;
  }
  const cards: TrackCard[] = [];
  tracks.forEach((t, trackIndex) => {
    const stats = allStats[trackIndex];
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
  });

  const query = (q ?? "").trim();
  const shown = query ? cards.filter((c) => c.name.includes(query)) : cards;

  /* the cover column arrives with v13b; the list still works before it does */
  const courseRows = courseQuery.error
    ? (await supabase
        .from("courses")
        .select("id, title_ar, summary_ar, level, course_sources(source_id)")
        .eq("is_published", true)
        .order("sort", { ascending: true })).data
    : courseQuery.data;
  const courses = (((courseRows ?? []) as unknown) as {
    id: string;
    title_ar: string;
    summary_ar: string | null;
    level: string | null;
    cover_url?: string | null;
    course_sources: { source_id: string }[];
  }[]).map((row) => ({
    id: row.id,
    title: row.title_ar,
    summary: row.summary_ar,
    cover: row.cover_url ?? null,
    meta: [row.level ?? "", row.course_sources?.length ? `${row.course_sources.length} مصدر` : "لسه من غير مصادر"]
      .filter(Boolean)
      .join(" · "),
  }));

  const withCovers = await Promise.all(
    courses.map(async (course) => ({ ...course, cover: await coverUrl(supabase, course.cover) })),
  );

  return <TracksView cards={shown} courses={withCovers} tab={activeTab} initialQuery={query} />;
}
