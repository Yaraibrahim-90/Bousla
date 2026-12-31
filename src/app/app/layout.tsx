import { Sidebar } from "@/components/Sidebar";
import { BellPanel } from "@/components/BellPanel";
import { ar } from "@/lib/format";
import { getActiveEnrollment, getProfile, getStageProgress, getStages, getStreak, requireUser } from "@/lib/data";
import { getStudentNotifications } from "@/lib/notifications";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireUser();
  const profile = await getProfile(supabase, user.id);
  const enrollment = await getActiveEnrollment(supabase, user.id);

  let doneStages = 0;
  let totalStages = 0;
  let trackName: string | null = null;
  let streak = { days: 0, dots: [false, false, false, false, false, false, false] };
  let stageLabel: string | null = null;

  if (enrollment) {
    const stages = await getStages(supabase, enrollment.track_id);
    const progress = await getStageProgress(supabase, enrollment.id);
    totalStages = stages.length;
    doneStages = progress.filter((p) => p.status === "done").length;
    const { data: track } = await supabase
      .from("tracks")
      .select("name_ar")
      .eq("id", enrollment.track_id)
      .maybeSingle();
    trackName = (track as { name_ar: string } | null)?.name_ar ?? null;
    streak = await getStreak(supabase, enrollment.id);
    const currentIndex = enrollment.current_stage_id
      ? stages.findIndex((s) => s.id === enrollment.current_stage_id)
      : -1;
    const stageNumber = currentIndex >= 0 ? currentIndex + 1 : Math.min(doneStages + 1, totalStages);
    if (totalStages > 0) stageLabel = `المرحلة ${ar(stageNumber)}`;
  }

  const bellItems = (await getStudentNotifications(supabase, user.id)).slice(0, 3);

  return (
    <div className="shell">
      <Sidebar
        name={profile?.name || user.email?.split("@")[0] || ""}
        email={profile?.email || user.email || ""}
        doneStages={doneStages}
        totalStages={totalStages}
        trackName={trackName}
        streak={streak}
        stageLabel={stageLabel}
      />

      <main className="shell__main">
        <div className="topbar">
          <form action="/app/tracks" className="topbar__form">
            <input className="topbar__search" name="q" placeholder="ابحث في مسارك..." aria-label="بحث" />
          </form>
          <button className="round-btn round-btn--info" type="button" aria-label="معلومات" />
          <BellPanel items={bellItems} />
        </div>
        {children}
      </main>
    </div>
  );
}
