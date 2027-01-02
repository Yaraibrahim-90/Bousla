"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createChallengeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = String(formData.get("title_ar") ?? "").trim();
  const dailyTask = String(formData.get("daily_task_ar") ?? "").trim();
  const days = Math.max(1, Math.min(365, Number(formData.get("days") ?? 30) || 30));
  const minutes = Math.max(5, Math.min(240, Number(formData.get("minutes_per_day") ?? 20) || 20));
  const startDay = Number(formData.get("start_day") ?? 0);
  const startMonth = Number(formData.get("start_month") ?? 0);
  const startYear = Number(formData.get("start_year") ?? 0);
  const startInput =
    startDay && startMonth && startYear
      ? `${startYear}-${String(startMonth).padStart(2, "0")}-${String(startDay).padStart(2, "0")}`
      : String(formData.get("starts_at") ?? "").trim();
  const rules = formData.getAll("rules").map((row) => String(row)).filter(Boolean);
  if (!title) redirect("/app/community/new?error=title");

  const { data, error } = await supabase
    .from("challenges")
    .insert({
      title_ar: title,
      daily_task_ar: dailyTask || null,
      days,
      minutes_per_day: minutes,
      starts_at: startInput || new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }),
      rules: rules.length ? rules : null,
      track_id: String(formData.get("track_id") ?? "") || null,
      is_official: false,
      created_by: user.id,
    })
    .select("id")
    .maybeSingle();

  if (error || !data) redirect(`/app/community/new?error=${encodeURIComponent(error?.message ?? "insert")}`);

  const challengeId = (data as { id: string }).id;
  await supabase.from("challenge_members").insert({ challenge_id: challengeId, user_id: user.id });
  revalidatePath("/app/community");
  redirect(`/app/community/challenge/${challengeId}?created=1`);
}

export async function joinChallengeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const challengeId = String(formData.get("challenge_id") ?? "");
  if (!challengeId) redirect("/app/community");
  const { error } = await supabase
    .from("challenge_members")
    .insert({ challenge_id: challengeId, user_id: user.id });
  revalidatePath("/app/community");
  redirect(`/app/community/challenge/${challengeId}${error ? `?error=${encodeURIComponent(error.message)}` : "?joined=1"}`);
}

export async function deleteChallengeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const challengeId = String(formData.get("challenge_id") ?? "");
  await supabase.from("challenges").delete().eq("id", challengeId).eq("created_by", user.id);
  revalidatePath("/app/community");
  redirect("/app/community");
}

export async function createGroupAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name_ar") ?? "").trim();
  const about = String(formData.get("about_ar") ?? "").trim();
  if (!name) redirect("/app/community/groups/new?error=name");

  /* the choices on «مجموعة جديدة» — stored when v14c is in, skipped when it is not yet */
  const kind = String(formData.get("kind") ?? "free") === "track" ? "track" : "free";
  const trackId = String(formData.get("track_id") ?? "").trim() || null;
  const joinRaw = String(formData.get("join_mode") ?? "link");
  const joinMode = ["track", "link", "invite", "owner"].includes(joinRaw) ? joinRaw : "link";
  const writeRaw = String(formData.get("write_mode") ?? "all");
  const writeMode = ["all", "link", "invite"].includes(writeRaw) ? writeRaw : "all";
  let rules: string[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("rules_json") ?? "[]"));
    if (Array.isArray(parsed)) rules = parsed.map((row) => String(row).trim()).filter(Boolean).slice(0, 12);
  } catch {
    rules = [];
  }

  let { data, error } = await supabase
    .from("groups")
    .insert({
      name_ar: name,
      about_ar: about || null,
      is_official: false,
      created_by: user.id,
      kind,
      track_id: kind === "track" ? trackId : null,
      join_mode: joinMode,
      write_mode: writeMode,
      rules_ar: rules,
    })
    .select("id")
    .maybeSingle();

  if (error && /(kind|join_mode|write_mode|rules_ar)/.test(error.message)) {
    ({ data, error } = await supabase
      .from("groups")
      .insert({ name_ar: name, about_ar: about || null, is_official: false, created_by: user.id })
      .select("id")
      .maybeSingle());
  }

  if (error || !data) redirect(`/app/community/groups/new?error=${encodeURIComponent(error?.message ?? "insert")}`);

  const groupId = (data as { id: string }).id;
  await supabase.from("group_members").insert({ group_id: groupId, user_id: user.id, role: "owner" });
  revalidatePath("/app/community");
  redirect(`/app/community/group/${groupId}?created=1`);
}

export async function joinGroupAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const groupId = String(formData.get("group_id") ?? "");
  if (!groupId) redirect("/app/community?tab=groups");
  const { error } = await supabase.from("group_members").insert({ group_id: groupId, user_id: user.id });
  revalidatePath("/app/community");
  redirect(`/app/community/group/${groupId}${error ? `?error=${encodeURIComponent(error.message)}` : "?joined=1"}`);
}

export async function leaveGroupAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const groupId = String(formData.get("group_id") ?? "");
  if (!groupId) redirect("/app/community?tab=groups");
  await supabase.from("group_members").delete().eq("group_id", groupId).eq("user_id", user.id);
  revalidatePath("/app/community");
  redirect(`/app/community/group/${groupId}?left=1`);
}

export async function setGroupAgreedAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const groupId = String(formData.get("group_id") ?? "");
  const agreed = String(formData.get("agreed_ar") ?? "").trim();
  if (!groupId) redirect("/app/community?tab=groups");
  const { error } = await supabase.from("groups").update({ agreed_ar: agreed || null }).eq("id", groupId);
  revalidatePath(`/app/community/group/${groupId}`);
  redirect(`/app/community/group/${groupId}${error ? `?error=${encodeURIComponent("العمود لسه مش موجود — شغّل ملف الـSQL الأول")}` : "?agreed=1"}`);
}

export async function postToGroupAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const groupId = String(formData.get("group_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  const replyTo = String(formData.get("reply_to") ?? "").trim() || null;
  if (!groupId || !body) redirect(`/app/community/group/${groupId}`);
  /* every post is an ordinary message; if reply_to is not there yet the post still lands */
  let { error } = await supabase
    .from("group_posts")
    .insert({ group_id: groupId, user_id: user.id, body, reply_to: replyTo });
  if (error && /reply_to/.test(error.message)) {
    ({ error } = await supabase.from("group_posts").insert({ group_id: groupId, user_id: user.id, body }));
  }
  revalidatePath(`/app/community/group/${groupId}`);
  redirect(`/app/community/group/${groupId}${error ? `?error=${encodeURIComponent(error.message)}` : ""}`);
}

export async function checkInChallengeAction(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const challengeId = String(formData.get("challenge_id") ?? "");
  if (!challengeId) redirect("/app/community");

  /* the day the student is living in, not the UTC day */
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  /* «عملت ايه» — the note the student writes when they mark the day done */
  const note = String(formData.get("note") ?? "").trim();
  let { error } = await supabase
    .from("challenge_checkins")
    .insert({ challenge_id: challengeId, user_id: user.id, day_on: today, note_ar: note || null });
  if (error && /note_ar/.test(error.message)) {
    ({ error } = await supabase
      .from("challenge_checkins")
      .insert({ challenge_id: challengeId, user_id: user.id, day_on: today }));
  }

  // one source of numbers: the check-in rows. The counters on challenge_members
  // are no longer written here; every screen computes from challenge_checkins.

  revalidatePath(`/app/community/challenge/${challengeId}`);
  redirect(
    `/app/community/challenge/${challengeId}/inside${error ? `?error=${encodeURIComponent(error.message)}` : "?checked=1"}`,
  );
}
