import type { SupabaseServerClient } from "./data";
import { getStageSources, getTrackBySlug } from "./data";
import type { SourceRow, StageRow, TrackRow } from "./types";

export type LanguageRow = {
  id: string;
  track_id: string;
  code: string;
  direction: string;
  sort: number;
  is_active: boolean;
};

export type LevelRow = {
  id: string;
  language_id: string;
  code: string;
  title_ar: string;
  minutes: number | null;
  sort: number;
  is_active: boolean;
};

export type LevelStageRow = { level_id: string; stage_id: string; ord: number; stage: StageRow };

export type StageWordRow = {
  id: string;
  stage_id: string;
  part_id: string | null;
  word_foreign: string;
  meaning_ar: string;
  source_kind: "video" | "book" | null;
  example_foreign: string | null;
  example_ar: string | null;
  sort: number;
};

export type PartProgressRow = {
  id: string;
  user_id: string;
  part_id: string;
  status: "todo" | "doing" | "done";
  completed_at: string | null;
};

type QueryResult = PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>;

/* The language tables may not exist yet on a given project. Every read here
   answers with an empty list in that case, so the screens show an honest
   empty state instead of a crash. */
async function rows<T>(query: QueryResult): Promise<T[]> {
  try {
    const { data, error } = await query;
    if (error) return [];
    return ((data as T[] | null) ?? []);
  } catch {
    return [];
  }
}

export async function getLanguages(supabase: SupabaseServerClient) {
  const list = await rows<LanguageRow & { track: TrackRow | null }>(
    supabase
      .from("languages")
      .select("*, track:tracks(*)")
      .eq("is_active", true)
      .order("sort", { ascending: true }),
  );
  return list.filter((row) => row.track && row.track.is_published !== false);
}

export async function getLanguageBySlug(supabase: SupabaseServerClient, slug: string) {
  const track = await getTrackBySlug(supabase, slug);
  if (!track) return null;
  const found = await rows<LanguageRow>(
    supabase.from("languages").select("*").eq("track_id", track.id).maybeSingle(),
  );
  const language = (found as unknown as LanguageRow[])[0] ?? null;
  if (!language) return null;
  return { track, language };
}

export async function getLevels(supabase: SupabaseServerClient, languageId: string) {
  return rows<LevelRow>(
    supabase
      .from("language_levels")
      .select("*")
      .eq("language_id", languageId)
      .eq("is_active", true)
      .order("sort", { ascending: true }),
  );
}

export async function getLevelByCode(supabase: SupabaseServerClient, languageId: string, code: string) {
  const list = await rows<LevelRow>(
    supabase
      .from("language_levels")
      .select("*")
      .eq("language_id", languageId)
      .eq("code", code)
      .maybeSingle(),
  );
  return list[0] ?? null;
}

export async function getLevelStages(supabase: SupabaseServerClient, levelId: string) {
  const list = await rows<{ level_id: string; stage_id: string; ord: number; stage: StageRow | null }>(
    supabase
      .from("level_stages")
      .select("level_id, stage_id, ord, stage:stages(*)")
      .eq("level_id", levelId)
      .order("ord", { ascending: true }),
  );
  return list
    .filter((row) => row.stage)
    .map((row) => ({
      level_id: row.level_id,
      stage_id: row.stage_id,
      ord: row.ord,
      stage: {
        ...(row.stage as StageRow),
        project_criteria: Array.isArray((row.stage as StageRow).project_criteria)
          ? (row.stage as StageRow).project_criteria
          : [],
      },
    })) as LevelStageRow[];
}

export async function getStageWords(supabase: SupabaseServerClient, stageId: string) {
  return rows<StageWordRow>(
    supabase.from("stage_words").select("*").eq("stage_id", stageId).order("sort", { ascending: true }),
  );
}

export async function getStageWordsFor(supabase: SupabaseServerClient, stageIds: string[]) {
  if (!stageIds.length) return [];
  return rows<StageWordRow>(
    supabase.from("stage_words").select("*").in("stage_id", stageIds).order("sort", { ascending: true }),
  );
}

export async function getPartProgress(supabase: SupabaseServerClient, userId: string, partIds: string[]) {
  if (!partIds.length) return new Map<string, PartProgressRow>();
  const list = await rows<PartProgressRow>(
    supabase.from("part_progress").select("*").eq("user_id", userId).in("part_id", partIds),
  );
  return new Map(list.map((row) => [row.part_id, row]));
}

/** the source a stage is studied through: the default first, else the first by sort */
export async function getChosenSource(supabase: SupabaseServerClient, stageId: string) {
  const links = await getStageSources(supabase, stageId);
  const chosen = links.find((l) => l.is_default) ?? links[0] ?? null;
  return { chosen, links };
}

export type StageBrief = {
  stage: StageRow;
  ord: number;
  source: SourceRow | null;
  parts: { id: string; ord: number; title: string; minutes: number | null; video_id: string | null }[];
  sourceCount: number;
  minutes: number;
};

/** per-stage facts the level and language screens show: chosen source, parts, minutes */
export async function getStageBriefs(supabase: SupabaseServerClient, stages: LevelStageRow[]) {
  const out: StageBrief[] = [];
  for (const row of stages) {
    const { chosen, links } = await getChosenSource(supabase, row.stage_id);
    const source = chosen?.source ?? null;
    let parts: StageBrief["parts"] = [];
    if (source) {
      const list = await rows<{ id: string; ord: number; title: string; minutes: number | null; video_id: string | null }>(
        supabase
          .from("source_parts")
          .select("id, ord, title, minutes, video_id")
          .eq("source_id", source.id)
          .order("ord", { ascending: true }),
      );
      parts = list;
    }
    out.push({
      stage: row.stage,
      ord: row.ord,
      source,
      parts,
      sourceCount: links.length,
      minutes: parts.reduce((sum, p) => sum + (p.minutes ?? 0), 0) || (source?.total_minutes ?? row.stage.est_minutes ?? 0),
    });
  }
  return out;
}

export function levelRange(levels: LevelRow[]) {
  if (!levels.length) return "";
  return `${levels[0].code} – ${levels[levels.length - 1].code}`;
}

/** one query for a whole language: sources linked to these stages, and their minutes */
export async function getLanguageStats(supabase: SupabaseServerClient, stageIds: string[]) {
  if (!stageIds.length) return { sourceCount: 0, minutes: 0, allFree: false, parts: 0 };
  const links = await rows<{ stage_id: string; is_default: boolean; sort: number; source: { id: string; total_minutes: number | null; is_free: boolean } | null }>(
    supabase
      .from("stage_sources")
      .select("stage_id, is_default, sort, source:sources(id,total_minutes,is_free)")
      .in("stage_id", stageIds)
      .order("sort", { ascending: true }),
  );
  const byStage = new Map<string, typeof links>();
  for (const link of links) {
    const list = byStage.get(link.stage_id) ?? [];
    list.push(link);
    byStage.set(link.stage_id, list);
  }
  let minutes = 0;
  let allFree = links.length > 0;
  for (const stageId of stageIds) {
    const own = byStage.get(stageId) ?? [];
    const chosen = own.find((l) => l.is_default) ?? own[0];
    minutes += chosen?.source?.total_minutes ?? 0;
    if (!own.length || own.some((l) => l.source?.is_free === false)) allFree = false;
  }
  const sourceIds = Array.from(new Set(links.map((l) => l.source?.id).filter(Boolean))) as string[];
  let parts = 0;
  if (sourceIds.length) {
    const partRows = await rows<{ id: string }>(
      supabase.from("source_parts").select("id").in("source_id", sourceIds),
    );
    parts = partRows.length;
  }
  return { sourceCount: links.length, minutes, allFree, parts };
}
