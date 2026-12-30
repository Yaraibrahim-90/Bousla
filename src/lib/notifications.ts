import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export type StudentNotification = {
  id: string;
  title_ar: string;
  body_ar: string;
  sent_at: string | null;
};

/** notifications the student is allowed to see: everyone, their track, or their current stage */
export async function getStudentNotifications(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<StudentNotification[]> {
  const { data: enrollRows } = await supabase
    .from("enrollments")
    .select("track_id, current_stage_id")
    .eq("user_id", userId);
  const enrollments = (enrollRows ?? []) as { track_id: string | null; current_stage_id: string | null }[];
  const trackIds = enrollments.map((row) => row.track_id).filter(Boolean) as string[];
  const stageIds = enrollments.map((row) => row.current_stage_id).filter(Boolean) as string[];

  const { data, error } = await supabase
    .from("notifications")
    .select("id, title_ar, body_ar, sent_at, audience, track_id, stage_id")
    .order("sent_at", { ascending: false })
    .limit(30);
  if (error) return [];

  return ((data ?? []) as (StudentNotification & { audience: string; track_id: string | null; stage_id: string | null })[])
    .filter((row) => {
      if (row.audience === "all") return true;
      if (row.audience === "track") return row.track_id ? trackIds.includes(row.track_id) : false;
      if (row.audience === "stage") return row.stage_id ? stageIds.includes(row.stage_id) : false;
      return false;
    })
    .map(({ id, title_ar, body_ar, sent_at }) => ({ id, title_ar, body_ar, sent_at }));
}
