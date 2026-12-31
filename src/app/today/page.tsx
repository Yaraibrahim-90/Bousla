import { TodayEmpty } from "@/components/TodayEmpty";
import { getProfile, requireUser } from "@/lib/data";

export default async function TodayPage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const name = profile?.name || user.email?.split("@")[0] || "";
  const email = profile?.email || user.email || "";
  return <TodayEmpty name={name} email={email} />;
}
