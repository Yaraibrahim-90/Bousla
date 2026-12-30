import { LanguagesView, type LanguageCard } from "@/components/LanguagesView";
import {
  getActiveEnrollment,
  getFields,
  getStageProgress,
  getStageSources,
  getStages,
  getTrackStats,
  getTracks,
  requireUser,
} from "@/lib/data";

const CODES: Record<string, string> = {
  english: "EN",
  italian: "IT",
  german: "DE",
  french: "FR",
  spanish: "ES",
  hebrew: "HE",
  turkish: "TR",
  japanese: "JP",
};

function codeFor(slug: string, name: string): string {
  const hit = Object.keys(CODES).find((key) => slug.includes(key) || name.includes(key));
  return hit ? CODES[hit] : name.slice(0, 2).toUpperCase();
}

export default async function LanguagesPage() {
  const { supabase, user } = await requireUser();
  const [fields, tracks, enrollment] = await Promise.all([
    getFields(supabase),
    getTracks(supabase),
    getActiveEnrollment(supabase, user.id),
  ]);

  const languageField = fields.find((f) => f.slug === "languages" || f.name_ar.includes("لغ"));
  const list = languageField ? tracks.filter((t) => t.field_id === languageField.id) : [];

  let activeStages: { id: string }[] = [];
  let doneCount = 0;
  let currentStageId: string | null = null;
  if (enrollment) {
    const [stages, progress] = await Promise.all([
      getStages(supabase, enrollment.track_id),
      getStageProgress(supabase, enrollment.id),
    ]);
    activeStages = stages.map((s) => ({ id: s.id }));
    doneCount = progress.filter((p) => p.status === "done").length;
    currentStageId = enrollment.current_stage_id ?? null;
  }

  const cards: LanguageCard[] = [];
  for (const track of list) {
    const stats = await getTrackStats(supabase, track.id);
    const active = enrollment?.track_id === track.id;
    const links = stats.stages.length ? await getStageSources(supabase, stats.stages[0].id) : [];
    const types = Array.from(new Set(links.map((l) => l.source?.type).filter(Boolean))) as string[];
    const ord = active && currentStageId ? activeStages.findIndex((s) => s.id === currentStageId) + 1 : null;

    cards.push({
      id: track.id,
      slug: track.slug,
      name: track.name_ar,
      code: codeFor(track.slug, track.name_ar),
      summary: track.summary_ar ?? null,
      stageCount: stats.stageCount,
      sourceCount: stats.sourceCount,
      types,
      active,
      progress: active && activeStages.length ? Math.round((doneCount / activeStages.length) * 100) : 0,
      stageOrd: ord && ord > 0 ? ord : null,
    });
  }

  return <LanguagesView cards={cards} />;
}
