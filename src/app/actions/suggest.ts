"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** «اقترح مجال» — the student names the field they want; it lands in the admin's الاقتراحات page */
export async function suggestFieldAction(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  if (!name) redirect("/app/suggest?error=1");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("field_suggestions").insert({
    user_id: user.id,
    name_ar: name.slice(0, 120),
    note_ar: note ? note.slice(0, 400) : null,
  });

  revalidatePath("/app/suggest");
  revalidatePath("/admin/suggestions");
  redirect(error ? "/app/suggest?error=1" : "/app/suggest?sent=1");
}

/** «اقترح مصدر» من شاشة مصادر المرحلة — نفس جدول الاقتراحات، بس بنوع source ومرحلة */
export async function suggestSourceAction(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const stageId = String(formData.get("stageId") ?? "").trim();
  if (!name) redirect(`/app/suggest?kind=source&stage=${stageId}&error=1`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("field_suggestions").insert({
    user_id: user.id,
    name_ar: name.slice(0, 160),
    note_ar: note ? note.slice(0, 400) : null,
    kind: "source",
    stage_id: stageId || null,
  });

  revalidatePath("/admin/suggestions");
  redirect(`/app/suggest?kind=source&stage=${stageId}&${error ? "error=1" : "sent=1"}`);
}
