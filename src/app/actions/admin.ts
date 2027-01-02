"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile, type SupabaseServerClient } from "@/lib/data";

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const profile = await getProfile(supabase, user.id);
  if (!profile || profile.role !== "admin") redirect("/app");
  return supabase;
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createTrackAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const name = String(formData.get("name_ar") ?? "").trim();
  const fieldId = String(formData.get("field_id") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  if (!name || !fieldId) redirect("/admin/tracks?error=1");

  const { error } = await supabase.from("tracks").insert({
    field_id: fieldId,
    slug: slugInput ? slugify(slugInput) : `${slugify(name)}-${Date.now().toString(36).slice(-4)}`,
    name_ar: name,
    summary_ar: String(formData.get("summary_ar") ?? "").trim() || null,
    sort: Number(formData.get("sort") ?? 0) || 0,
    color: String(formData.get("color") ?? "").trim() || null,
    cover_url: String(formData.get("cover_url") ?? "").trim() || null,
    is_published: formData.get("is_published") === "on",
  });

  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks${error ? `?error=${encodeURIComponent(error.message)}` : "?created=1"}`);
}

export async function updateTrackAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase
    .from("tracks")
    .update({
      name_ar: String(formData.get("name_ar") ?? "").trim(),
      summary_ar: String(formData.get("summary_ar") ?? "").trim() || null,
      is_published: formData.get("is_published") === "on",
      sort: Number(formData.get("sort") ?? 0) || 0,
      color: String(formData.get("color") ?? "").trim() || null,
      cover_url: String(formData.get("cover_url") ?? "").trim() || null,
    })
    .eq("id", id);

  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

export async function createStageAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const trackId = String(formData.get("track_id") ?? "");
  const name = String(formData.get("name_ar") ?? "").trim();
  if (!trackId || !name) redirect("/admin/tracks?error=1");

  const criteria = String(formData.get("criteria") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const { error } = await supabase.from("stages").insert({
    track_id: trackId,
    ord: Number(formData.get("ord") ?? 1) || 1,
    name_ar: name,
    why_ar: String(formData.get("why_ar") ?? "").trim() || null,
    outcome_ar: String(formData.get("outcome_ar") ?? "").trim() || null,
    project_brief_ar: String(formData.get("project_brief_ar") ?? "").trim() || null,
    project_criteria: criteria,
    est_minutes: Number(formData.get("est_minutes") ?? 0) || null,
  });

  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks${error ? `?error=${encodeURIComponent(error.message)}` : "?created=1"}`);
}

export async function updateStageAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const criteria = String(formData.get("criteria") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const { error } = await supabase
    .from("stages")
    .update({
      ord: Number(formData.get("ord") ?? 1) || 1,
      name_ar: String(formData.get("name_ar") ?? "").trim(),
      why_ar: String(formData.get("why_ar") ?? "").trim() || null,
      outcome_ar: String(formData.get("outcome_ar") ?? "").trim() || null,
      project_brief_ar: String(formData.get("project_brief_ar") ?? "").trim() || null,
      project_criteria: criteria,
      est_minutes: Number(formData.get("est_minutes") ?? 0) || null,
    })
    .eq("id", id);

  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

export async function createSourceAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stage_id") ?? "");
  const title = String(formData.get("title_ar") ?? "").trim();
  if (!title) redirect(`/admin/stage/${stageId}/sources?error=1`);

  const { data, error } = await supabase
    .from("sources")
    .insert({
      title_ar: title,
      type: String(formData.get("type") ?? "video_playlist"),
      lang: String(formData.get("lang") ?? "ar"),
      level: String(formData.get("level") ?? "").trim() || null,
      url: String(formData.get("url") ?? "").trim() || null,
      provider: String(formData.get("provider") ?? "").trim() || null,
      total_minutes: Number(formData.get("total_minutes") ?? 0) || null,
      is_free: formData.get("is_free") === "on",
    })
    .select("id")
    .single();

  if (error || !data) redirect(`/admin/stage/${stageId}/sources?error=${encodeURIComponent(error?.message ?? "source")}`);

  const partsText = String(formData.get("parts") ?? "").trim();
  if (partsText) {
    const rows = partsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const [title, minutes] = line.split("|").map((piece) => piece.trim());
        return {
          source_id: (data as { id: string }).id,
          ord: index + 1,
          title: title || `الجزء ${index + 1}`,
          minutes: Number(minutes) || null,
        };
      });
    if (rows.length) await supabase.from("source_parts").insert(rows);
  }

  revalidatePath(`/admin/stage/${stageId}/sources`);
  redirect(`/admin/stage/${stageId}/sources?saved=1`);
}

/* A stage carries one default per language, so only that language's default is cleared. */
async function clearStageDefaults(supabase: SupabaseServerClient, stageId: string, lang: string) {
  const { data: links } = await supabase
    .from("stage_sources")
    .select("id, source_id, is_default")
    .eq("stage_id", stageId)
    .eq("is_default", true);
  const rows = (links as { id: string; source_id: string }[] | null) ?? [];
  if (!rows.length) return;
  const { data: srcs } = await supabase
    .from("sources")
    .select("id, lang")
    .in("id", rows.map((r) => r.source_id));
  const sameLang = new Set(
    ((srcs as { id: string; lang: string }[] | null) ?? []).filter((s) => s.lang === lang).map((s) => s.id),
  );
  const ids = rows.filter((r) => sameLang.has(r.source_id)).map((r) => r.id);
  if (ids.length) await supabase.from("stage_sources").update({ is_default: false }).in("id", ids);
}

export async function addStageSourceAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stage_id") ?? "");
  const sourceId = String(formData.get("source_id") ?? "");
  const makeDefault = formData.get("is_default") === "on";

  if (makeDefault) {
    const { data: src } = await supabase.from("sources").select("lang").eq("id", sourceId).maybeSingle();
    const lang = (src as { lang: string } | null)?.lang;
    if (lang) await clearStageDefaults(supabase, stageId, lang);
  }

  const { error } = await supabase
    .from("stage_sources")
    .insert({ stage_id: stageId, source_id: sourceId, is_default: makeDefault, sort: 99 });

  revalidatePath(`/admin/stage/${stageId}/sources`);
  redirect(`/admin/stage/${stageId}/sources${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

export async function setDefaultSourceAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stage_id") ?? "");
  const stageSourceId = String(formData.get("stage_source_id") ?? "");

  const { data: row } = await supabase
    .from("stage_sources")
    .select("source_id")
    .eq("id", stageSourceId)
    .maybeSingle();
  const sourceId = (row as { source_id: string } | null)?.source_id;
  if (sourceId) {
    const { data: src } = await supabase.from("sources").select("lang").eq("id", sourceId).maybeSingle();
    const lang = (src as { lang: string } | null)?.lang;
    if (lang) await clearStageDefaults(supabase, stageId, lang);
  }
  const { error } = await supabase
    .from("stage_sources")
    .update({ is_default: true })
    .eq("id", stageSourceId);

  revalidatePath(`/admin/stage/${stageId}/sources`);
  redirect(`/admin/stage/${stageId}/sources${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

export async function removeStageSourceAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stage_id") ?? "");
  const stageSourceId = String(formData.get("stage_source_id") ?? "");

  await supabase.from("stage_sources").delete().eq("id", stageSourceId);
  revalidatePath(`/admin/stage/${stageId}/sources`);
  redirect(`/admin/stage/${stageId}/sources?saved=1`);
}

/** write a question at a point in a source: it shows after whichever slice contains that second */
export async function addQuizQuestionAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stageId") ?? "");
  const sourceId = String(formData.get("sourceId") ?? "");
  const minute = Math.max(0, Math.min(100000, Number(formData.get("minute") ?? 0)));
  const question = String(formData.get("question") ?? "").trim();
  const options = [1, 2, 3, 4]
    .map((index) => String(formData.get(`option${index}`) ?? "").trim())
    .filter(Boolean);
  const correct = Math.max(0, Number(formData.get("correct") ?? 0));
  const reason = String(formData.get("reason") ?? "").trim();

  if (!stageId || !sourceId || !question || options.length < 2) {
    redirect(`/admin/stage/${stageId}/questions?error=1`);
  }

  const { error } = await supabase.from("quiz_questions").insert({
    stage_id: stageId,
    source_id: sourceId,
    start_second: minute * 60,
    question_ar: question,
    options,
    correct_index: Math.min(correct, options.length - 1),
    reason_ar: reason || null,
    sort: minute,
  });
  if (error) {
    redirect(`/admin/stage/${stageId}/questions?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath(`/admin/stage/${stageId}/questions`);
  redirect(`/admin/stage/${stageId}/questions?saved=1`);
}

export async function deleteTrackAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const confirm = formData.get("confirm") === "on";
  if (!id || !confirm) redirect("/admin/tracks?error=confirm");

  const { data: stageRows } = await supabase.from("stages").select("id").eq("track_id", id);
  const stageIds = ((stageRows ?? []) as { id: string }[]).map((row) => row.id);
  if (stageIds.length) {
    await supabase.from("stage_sources").delete().in("stage_id", stageIds);
    await supabase.from("source_parts").delete().in("source_id", []);
    await supabase.from("stages").delete().in("id", stageIds);
  }
  await supabase.from("tracks").delete().eq("id", id);
  revalidatePath("/admin/tracks");
  redirect("/admin/tracks?deleted=1");
}

export async function deleteStageAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const trackId = String(formData.get("track_id") ?? "");
  const confirm = formData.get("confirm") === "on";
  if (!id || !confirm) redirect("/admin/tracks?error=confirm");

  await supabase.from("stage_sources").delete().eq("stage_id", id);
  await supabase.from("stages").delete().eq("id", id);
  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks?deleted=1${trackId ? `#${trackId}` : ""}`);
}

/** approve / ask for changes / reject a submitted project (design 064) */
export async function reviewProjectAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const projectId = String(formData.get("projectId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("review_note") ?? "").trim();
  if (!projectId) redirect("/admin/reviews");
  const status = decision === "approve" ? "approved" : decision === "changes" ? "changes" : "rejected";
  const { error } = await supabase
    .from("projects")
    .update({ status, reviewed_at: new Date().toISOString(), review_note: note || null })
    .eq("id", projectId);
  if (error) redirect(`/admin/reviews?id=${projectId}&error=1`);

  // Approving a project grants the «مشروع مقبول» badge once per student.
  if (status === "approved") {
    const { data: project } = await supabase
      .from("projects")
      .select("user_id")
      .eq("id", projectId)
      .maybeSingle();
    const { data: badge } = await supabase
      .from("badges")
      .select("id")
      .eq("code", "project_approved")
      .maybeSingle();
    const studentId = (project as { user_id: string } | null)?.user_id;
    const badgeId = (badge as { id: string } | null)?.id;
    if (studentId && badgeId) {
      await supabase
        .from("user_badges")
        .upsert(
          { user_id: studentId, badge_id: badgeId, project_id: projectId },
          { onConflict: "user_id,badge_id", ignoreDuplicates: true },
        );
    }
  }

  revalidatePath("/admin/reviews");
  redirect("/admin/reviews?done=1");
}

/** save the stage details screen (design 061) and stay on it */
export async function saveStageDetailsAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  const criteria = String(formData.get("criteria") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const { error } = await supabase
    .from("stages")
    .update({
      ord: Number(formData.get("ord") ?? 1) || 1,
      name_ar: String(formData.get("name_ar") ?? "").trim(),
      why_ar: String(formData.get("why_ar") ?? "").trim() || null,
      outcome_ar: String(formData.get("outcome_ar") ?? "").trim() || null,
      project_brief_ar: String(formData.get("project_brief_ar") ?? "").trim() || null,
      project_criteria: criteria,
      est_minutes: Number(formData.get("est_minutes") ?? 0) || null,
    })
    .eq("id", id);

  revalidatePath(`/admin/stage/${id}`);
  redirect(`/admin/stage/${id}${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

/** copy a track with its stages and their sources, as a new draft (design 060 «نسخ المسار») */
export async function copyTrackAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const trackId = String(formData.get("track_id") ?? "");
  const { data: trackRow } = await supabase
    .from("tracks")
    .select("id, field_id, name_ar, summary_ar, sort")
    .eq("id", trackId)
    .maybeSingle();
  const track = trackRow as { id: string; field_id: string; name_ar: string; summary_ar: string | null; sort: number } | null;
  if (!track) redirect("/admin/tracks?error=1");

  const { data: newTrack, error: trackError } = await supabase
    .from("tracks")
    .insert({
      field_id: track.field_id,
      slug: `${slugify(track.name_ar)}-copy-${Date.now().toString(36).slice(-4)}`,
      name_ar: `${track.name_ar} (نسخة)`,
      summary_ar: track.summary_ar,
      sort: (track.sort ?? 0) + 1,
      is_published: false,
    })
    .select("id")
    .single();
  if (trackError || !newTrack) redirect(`/admin/tracks?error=${encodeURIComponent(trackError?.message ?? "copy failed")}`);
  const newId = (newTrack as { id: string }).id;

  const { data: stageRows } = await supabase
    .from("stages")
    .select("id, ord, name_ar, why_ar, outcome_ar, project_brief_ar, project_criteria, est_minutes")
    .eq("track_id", trackId)
    .order("ord", { ascending: true });
  const stages = (stageRows ?? []) as {
    id: string;
    ord: number;
    name_ar: string;
    why_ar: string | null;
    outcome_ar: string | null;
    project_brief_ar: string | null;
    project_criteria: string[] | null;
    est_minutes: number | null;
  }[];

  for (const stage of stages) {
    const { data: newStage } = await supabase
      .from("stages")
      .insert({
        track_id: newId,
        ord: stage.ord,
        name_ar: stage.name_ar,
        why_ar: stage.why_ar,
        outcome_ar: stage.outcome_ar,
        project_brief_ar: stage.project_brief_ar,
        project_criteria: Array.isArray(stage.project_criteria) ? stage.project_criteria : [],
        est_minutes: stage.est_minutes,
      })
      .select("id")
      .single();
    if (!newStage) continue;
    const newStageId = (newStage as { id: string }).id;

    const { data: linkRows } = await supabase
      .from("stage_sources")
      .select("source_id, is_default, sort")
      .eq("stage_id", stage.id);
    const links = (linkRows ?? []) as { source_id: string; is_default: boolean; sort: number }[];
    if (links.length) {
      await supabase
        .from("stage_sources")
        .insert(links.map((link) => ({ stage_id: newStageId, source_id: link.source_id, is_default: link.is_default, sort: link.sort })));
    }
  }

  revalidatePath("/admin/tracks");
  redirect(`/admin/tracks/${newId}?copied=1`);
}

/** send an in-app notification to an audience (design 066) */
export async function sendNotificationAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "all");
  const trackId = String(formData.get("track_id") ?? "") || null;
  const stageId = String(formData.get("stage_id") ?? "") || null;
  if (!title || !body) redirect("/admin/notifications?error=1");

  const { error } = await supabase.from("notifications").insert({
    title_ar: title,
    body_ar: body,
    audience,
    track_id: audience === "track" || audience === "stage" ? trackId : null,
    stage_id: audience === "stage" ? stageId : null,
    sent_at: new Date().toISOString(),
  });

  revalidatePath("/admin/notifications");
  redirect(`/admin/notifications${error ? `?error=${encodeURIComponent(error.message)}` : "?sent=1"}`);
}

/** img-057: the full review page — per-criterion results, note, accept or needs-changes */
export async function reviewProjectFullAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const projectId = String(formData.get("projectId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("review_note") ?? "").trim();
  if (!projectId) redirect("/admin/reviews");

  const criteria: Record<string, boolean> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("criterion:") && (value === "yes" || value === "no")) {
      criteria[key.slice("criterion:".length)] = value === "yes";
    }
  }

  const status = decision === "changes" ? "changes" : "approved";
  const payload: Record<string, unknown> = {
    status,
    reviewed_at: new Date().toISOString(),
    review_note: note || null,
  };
  if (Object.keys(criteria).length) payload.criteria_results = criteria;

  let { error } = await supabase.from("projects").update(payload).eq("id", projectId);
  if (error && payload.criteria_results) {
    // the criteria_results column may not exist yet; save the decision without it and say so
    delete payload.criteria_results;
    const retry = await supabase.from("projects").update(payload).eq("id", projectId);
    error = retry.error;
    if (!error) redirect(`/admin/reviews/${projectId}?saved=1&nocriteria=1`);
  }
  if (error) redirect(`/admin/reviews/${projectId}?error=${encodeURIComponent(error.message)}`);

  if (status === "approved") {
    const { data: project } = await supabase.from("projects").select("user_id").eq("id", projectId).maybeSingle();
    const { data: badge } = await supabase.from("badges").select("id").eq("code", "project_approved").maybeSingle();
    const studentId = (project as { user_id: string } | null)?.user_id;
    const badgeId = (badge as { id: string } | null)?.id;
    if (studentId && badgeId) {
      await supabase
        .from("user_badges")
        .upsert(
          { user_id: studentId, badge_id: badgeId, project_id: projectId },
          { onConflict: "user_id,badge_id", ignoreDuplicates: true },
        );
    }
  }

  revalidatePath("/admin/reviews");
  revalidatePath(`/admin/reviews/${projectId}`);
  redirect(`/admin/reviews/${projectId}?saved=1`);
}

/** item 23: three project ideas per stage — title + steps, stored on the stage */
export async function saveProjectIdeasAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const stageId = String(formData.get("stageId") ?? "");
  const ideas: { title: string; requirement: string; steps: string[] }[] = [];
  for (let i = 1; i <= 3; i++) {
    const title = String(formData.get(`idea${i}_title`) ?? "").trim();
    const requirement = String(formData.get(`idea${i}_requirement`) ?? "").trim();
    const stepsRaw = String(formData.get(`idea${i}_steps`) ?? "");
    if (!title) continue;
    ideas.push({
      title,
      requirement,
      steps: stepsRaw.split("\n").map((line) => line.trim()).filter(Boolean),
    });
  }
  await supabase.from("stages").update({ project_ideas: ideas }).eq("id", stageId);
  revalidatePath(`/admin/stage/${stageId}`);
  redirect(`/admin/stage/${stageId}?saved=1`);
}

/** the admin clears a suggestion once it is handled */
export async function deleteSuggestionAction(formData: FormData): Promise<void> {
  const supabase = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  /* RLS reports no error when it blocks a delete, so check that a row actually went */
  const { data, error } = id
    ? await supabase.from("field_suggestions").delete().eq("id", id).select("id")
    : { data: [], error: null };
  const removed = Array.isArray(data) && data.length > 0;
  revalidatePath("/admin/suggestions");
  redirect(error || !removed ? "/admin/suggestions?error=1" : "/admin/suggestions?deleted=1");
}
