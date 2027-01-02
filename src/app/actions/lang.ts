"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** the student picked a different source for this language stage */
export async function chooseLangSourceAction(formData: FormData): Promise<void> {
  const stageId = String(formData.get("stageId") ?? "");
  const sourceId = String(formData.get("sourceId") ?? "");
  const back = String(formData.get("back") ?? "/app/languages");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!stageId || !sourceId) redirect(back);

  const { data } = await supabase.from("stage_progress").select("id").eq("stage_id", stageId).maybeSingle();
  const row = data as { id: string } | null;
  if (row) await supabase.from("stage_progress").update({ chosen_source_id: sourceId }).eq("id", row.id);

  revalidatePath(back);
  redirect(back);
}

/** «خلصت جزء» — one row per student per part */
export async function completePartAction(formData: FormData): Promise<void> {
  const partId = String(formData.get("partId") ?? "");
  const next = String(formData.get("next") ?? "/app/languages");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!partId) redirect(next);

  await supabase.from("part_progress").upsert(
    {
      user_id: user.id,
      part_id: partId,
      status: "done",
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,part_id" },
  );

  revalidatePath(next);
  redirect(next);
}

const MAX_AUDIO = 8 * 1024 * 1024;

/** language stage project: a recording (or a link), reviewed like any project */
export async function submitLangProjectAction(
  _prev: { error?: string; ok?: boolean },
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const stageId = String(formData.get("stageId") ?? "");
  const back = String(formData.get("back") ?? "/app/languages");
  const note = String(formData.get("note") ?? "").trim();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "لازم تدخل الأول." };
  if (!stageId) return { error: "المرحلة مش معروفة." };

  const file = formData.get("audio");
  const link = String(formData.get("link") ?? "").trim();
  let path: string | null = null;

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_AUDIO) return { error: "التسجيل أكبر من ٨ ميجا — سجّل أقصر وجرب تاني." };
    const ext = (file.name.split(".").pop() ?? "webm").toLowerCase().replace(/[^a-z0-9]/g, "") || "webm";
    const objectPath = `${user.id}/project-${stageId}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("proofs").upload(objectPath, file, {
      contentType: file.type || "audio/webm",
      upsert: false,
    });
    if (error) return { error: `مشكلة في رفع التسجيل: ${error.message}` };
    path = objectPath;
  } else if (/^https?:\/\//i.test(link)) {
    path = link;
  } else {
    return { error: "سجّل دقيقة أو حط لينك تسجيل الأول." };
  }

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    stage_id: stageId,
    file_url: path,
    note: note || null,
    status: "pending",
  });
  if (error) return { error: `مشكلة في التسليم: ${error.message}` };

  revalidatePath(back);
  redirect(`${back}?submitted=1`);
}
