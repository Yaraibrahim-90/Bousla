import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createClientWithToken } from "@/lib/supabase/server";
import { getStudentNotifications, type StudentNotification } from "@/lib/notifications";

import type { ProfileRow } from "@/lib/types";
type Profile = ProfileRow | null;
type Enrollment = { id: string; track_id: string; current_stage_id: string | null } | null;

export type ShellData = {
  profile: Profile;
  enrollment: Enrollment;
  stages: { id: string; ord: number; name_ar: string; est_minutes: number | null }[];
  progress: { stage_id: string; status: string; chosen_source_id: string | null }[];
  doneStages: number;
  totalStages: number;
  trackName: string | null;
  streak: { days: number; dots: boolean[] };
  bellItems: StudentNotification[];
};

async function readShell(accessToken: string, userId: string): Promise<ShellData> {
  console.log("[shell] miss", userId);
  const supabase = createClientWithToken(accessToken);

  const [profileRes, enrollmentRes, bellItems] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase
      .from("enrollments")
      .select("id, track_id, current_stage_id")
      .eq("user_id", userId)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    getStudentNotifications(supabase, userId).then((rows) => rows.slice(0, 3)),
  ]);

  const profile = (profileRes.data as Profile) ?? null;
  const enrollment = (enrollmentRes.data as Enrollment) ?? null;

  let stages: { id: string; ord: number; name_ar: string; est_minutes: number | null }[] = [];
  let progress: { stage_id: string; status: string; chosen_source_id: string | null }[] = [];
  let doneStages = 0;
  let trackName: string | null = null;
  let streak = { days: 0, dots: [false, false, false, false, false, false, false] };

  if (enrollment) {
    const [stageRes, progressRes, trackRes, streakRes] = await Promise.all([
      supabase.from("stages").select("id, ord, name_ar, est_minutes").eq("track_id", enrollment.track_id).order("ord"),
      supabase.from("stage_progress").select("stage_id, status, chosen_source_id").eq("enrollment_id", enrollment.id),
      supabase.from("tracks").select("name_ar").eq("id", enrollment.track_id).maybeSingle(),
      supabase.from("day_tasks").select("done_at").eq("enrollment_id", enrollment.id).not("done_at", "is", null),
    ]);
    stages = ((stageRes.data ?? []) as unknown) as { id: string; ord: number; name_ar: string; est_minutes: number | null }[];
    progress = ((progressRes.data ?? []) as unknown) as { stage_id: string; status: string; chosen_source_id: string | null }[];
    doneStages = progress.filter((row) => row.status === "done").length;
    trackName = ((trackRes.data as { name_ar: string } | null)?.name_ar) ?? null;

    const days = new Set(
      (((streakRes.data ?? []) as unknown) as { done_at: string | null }[])
        .map((row) => (row.done_at ? new Date(row.done_at).toDateString() : ""))
        .filter(Boolean),
    );
    let count = 0;
    const cursor = new Date();
    for (let i = 0; i < 60; i++) {
      if (days.has(cursor.toDateString())) {
        count += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    streak = { days: count, dots: [0, 1, 2, 3, 4, 5, 6].map((i) => i < count) };
  }

  return {
    profile,
    enrollment,
    stages,
    progress,
    doneStages,
    totalStages: stages.length,
    trackName,
    streak,
    bellItems,
  };
}

/* the shared shell reads are the same on every page; a short window keeps them warm
   without ever showing a change for longer than the window. Token validation still
   happens on every request — this only caches the rows that follow it. */
export const getShellData = unstable_cache(readShell, ["app-shell-v1"], { revalidate: 20 });

/** the shell rows for this request: token check always runs, the rows come from the short cache */
export async function getShell() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: sessionData } = await supabase.auth.getSession();
  const shell = await getShellData(sessionData.session?.access_token ?? "", user.id);
  return { supabase, user, shell };
}
