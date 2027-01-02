"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** item 23: the student picks one of the stage's project ideas; the pick sticks per stage */
export async function chooseIdeaAction(formData: FormData): Promise<void> {
  const stageId = String(formData.get("stageId") ?? "");
  const ideaIndex = Number(formData.get("ideaIndex") ?? -1);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("project_choices")
    .upsert({ user_id: user.id, stage_id: stageId, idea_index: ideaIndex }, { onConflict: "user_id,stage_id" });

  revalidatePath(`/app/stage/${stageId}/submit`);
  redirect(`/app/stage/${stageId}/submit${error ? "?choose_error=1" : ""}`);
}
