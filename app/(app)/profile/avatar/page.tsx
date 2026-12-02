import { BackButton } from "@/components/ui";
import AvatarPicker from "@/components/AvatarPicker";
import { bestStreak, myPaths } from "@/lib/myprogress";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Page() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: prof } = await sb.from("profiles").select("avatar").eq("id", user!.id).single();
  const { progress } = await myPaths();
  return (
    <>
      <div className="row"><BackButton href="/profile" /><h1 style={{ fontSize: 24 }}>اختار شخصيتك</h1></div>
      <AvatarPicker current={prof?.avatar ?? "A1"} best={bestStreak(progress.map((p) => p.done_at))} />
    </>
  );
}
