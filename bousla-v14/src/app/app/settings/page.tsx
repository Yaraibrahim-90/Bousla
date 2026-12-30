import { requireUser, getProfile } from "@/lib/data";
import { SettingsForm } from "./form";

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الإعدادات</h1>
        <p className="page-sub">حسابك · وقتك · الإشعارات · الخصوصية</p>
      </div>

      <SettingsForm
        name={profile?.name ?? ""}
        email={profile?.email ?? user.email ?? ""}
        minutes={profile?.daily_minutes ?? 30}
        days={profile?.days_per_week ?? 5}
      />
    </div>
  );
}
