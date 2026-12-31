import { requireUser, getProfile } from "@/lib/data";
import { SettingsForm } from "./form";

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);

  const { data: prefs } = await supabase
    .from("profiles")
    .select("notify_daily_reminder, notify_streak, notify_community, notify_badges, privacy_progress, privacy_streak")
    .eq("id", user.id)
    .maybeSingle();
  const prefsRow = (prefs ?? {}) as {
    notify_daily_reminder?: boolean | null;
    notify_streak?: boolean | null;
    notify_community?: boolean | null;
    notify_badges?: boolean | null;
    privacy_progress?: string | null;
    privacy_streak?: boolean | null;
  };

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
        notify={{
          daily: prefsRow.notify_daily_reminder ?? true,
          streak: prefsRow.notify_streak ?? true,
          community: prefsRow.notify_community ?? true,
          badges: prefsRow.notify_badges ?? true,
        }}
        privacy={{
          progress: prefsRow.privacy_progress === "community" ? "community" : "me",
          streak: prefsRow.privacy_streak ?? true,
        }}
      />
    </div>
  );
}
