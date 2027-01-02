import { Sidebar } from "@/components/Sidebar";
import { BellPanel } from "@/components/BellPanel";
import { BackButton } from "@/components/BackButton";
import { ar } from "@/lib/format";
import { getShell } from "@/lib/shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, shell } = await getShell();
  const { profile, enrollment, stages, doneStages, totalStages, trackName, streak, bellItems } = shell;

  let stageLabel: string | null = null;
  if (enrollment && totalStages > 0) {
    const currentIndex = enrollment.current_stage_id
      ? stages.findIndex((s) => s.id === enrollment.current_stage_id)
      : -1;
    const stageNumber = currentIndex >= 0 ? currentIndex + 1 : Math.min(doneStages + 1, totalStages);
    stageLabel = `المرحلة ${ar(stageNumber)}`;
  }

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
          <BackButton />
          <button className="round-btn round-btn--info" type="button" aria-label="معلومات" />
          <BellPanel items={bellItems} />
        </div>
        {children}
      </main>
    </div>
  );
}
