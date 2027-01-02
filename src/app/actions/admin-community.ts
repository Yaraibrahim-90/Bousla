"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/* a "use server" module only hands out its own actions, so the admin check lives here */
async function adminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if ((data as { role?: string } | null)?.role !== "admin") redirect("/app");
  return { supabase, user };
}

/** item 25: an official challenge every student sees on المجتمع */
export async function adminCreateChallengeAction(formData: FormData): Promise<void> {
  const { supabase, user } = await adminClient();
  const title = String(formData.get("title_ar") ?? "").trim();
  const dailyTask = String(formData.get("daily_task_ar") ?? "").trim();
  const days = Math.max(1, Math.min(365, Number(formData.get("days") ?? 30) || 30));
  const minutes = Math.max(5, Math.min(240, Number(formData.get("minutes_per_day") ?? 20) || 20));
  const startsAt = String(formData.get("starts_at") ?? "").trim();
  const trackId = String(formData.get("track_id") ?? "").trim();
  if (!title) redirect("/admin/community?error=title");

  const { error } = await supabase.from("challenges").insert({
    title_ar: title,
    daily_task_ar: dailyTask || null,
    days,
    minutes_per_day: minutes,
    starts_at: startsAt || new Date().toISOString().slice(0, 10),
    track_id: trackId || null,
    is_official: true,
    created_by: user?.id ?? null,
  });

  revalidatePath("/admin/community");
  revalidatePath("/app/community");
  redirect(`/admin/community${error ? `?error=${encodeURIComponent(error.message)}` : "?challenge=1"}`);
}

/** item 25: an official group every student sees on المجتمع */
export async function adminCreateGroupAction(formData: FormData): Promise<void> {
  const { supabase, user } = await adminClient();
  const name = String(formData.get("name_ar") ?? "").trim();
  const about = String(formData.get("about_ar") ?? "").trim();
  const trackId = String(formData.get("track_id") ?? "").trim();
  if (!name) redirect("/admin/community?error=name");

  const { error } = await supabase.from("groups").insert({
    name_ar: name,
    about_ar: about || null,
    track_id: trackId || null,
    is_official: true,
    created_by: user?.id ?? null,
  });

  revalidatePath("/admin/community");
  revalidatePath("/app/community");
  redirect(`/admin/community${error ? `?error=${encodeURIComponent(error.message)}` : "?group=1"}`);
}

/** take an official one down again */
export async function adminDeleteCommunityAction(formData: FormData): Promise<void> {
  const { supabase, user } = await adminClient();
  const id = String(formData.get("id") ?? "");
  const table = String(formData.get("table") ?? "");
  const removed =
    table === "challenges"
      ? await supabase.from("challenges").delete().eq("id", id).select("id")
      : table === "groups"
        ? await supabase.from("groups").delete().eq("id", id).select("id")
        : { data: [], error: null };
  revalidatePath("/admin/community");
  revalidatePath("/app/community");
  const ok = Array.isArray(removed.data) && removed.data.length > 0;
  redirect(`/admin/community${ok ? "?deleted=1" : "?error=delete"}`);
}
