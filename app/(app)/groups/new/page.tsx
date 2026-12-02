import { BackButton } from "@/components/ui";
import { NewGroupForm } from "@/components/GroupForms";
import { supabaseServer } from "@/lib/supabase/server";

export default async function NewGroup() {
  const sb = await supabaseServer();
  const { data } = await sb.from("fields").select("slug,title").order("position");
  return (
    <>
      <div className="row"><BackButton href="/groups" /><h1 style={{ fontSize: 24 }}>مجموعة جديدة</h1></div>
      <NewGroupForm fields={data ?? []} />
    </>
  );
}
