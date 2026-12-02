"use server";
import { redirect } from "next/navigation";
import { getField } from "@/lib/catalog";
import { supabaseServer } from "@/lib/supabase/server";

export async function startTaster(slug: string) {
  const r = await getField(slug);
  if (!r || !r.field.published || !r.stages.length) redirect("/tech");
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: ex } = await sb.from("tasters").select("field_slug").eq("user_id", user.id).eq("field_slug", slug).maybeSingle();
  if (!ex) await sb.from("tasters").insert({ user_id: user.id, field_slug: slug });
  redirect(`/path/${slug}/1/sources`);
}

export async function setVerdict(slug: string, verdict: string) {
  if (!["continue", "another", "notfit"].includes(verdict)) redirect("/tech");
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  await sb.from("tasters").update({ verdict, verdict_at: new Date().toISOString() }).eq("user_id", user.id).eq("field_slug", slug);
  redirect(verdict === "continue" ? `/path/${slug}` : verdict === "another" ? "/tech/results" : "/tech/questions");
}
