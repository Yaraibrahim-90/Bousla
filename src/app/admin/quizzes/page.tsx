import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/data";

export default async function AdminQuizzesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("stages").select("id").order("ord", { ascending: true }).limit(1);
  const first = ((data ?? []) as { id: string }[])[0];
  if (!first) redirect("/admin");
  redirect(`/admin/stage/${first.id}/questions`);
}
