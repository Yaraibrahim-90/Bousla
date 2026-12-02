import { supabaseServer } from "./supabase/server";
import { cairoDay, myPaths, streak } from "./myprogress";

export type Challenge = { id: string; code: string; owner_id: string; kind: "stage" | "free"; name: string; details: string; stage_key: string | null; start_date: string | null; end_date: string | null; goal_hours: number | null; mode: "against" | "together" };
export type Member = { challenge_id: string; user_id: string; name: string; avatar: string; score: number; done_days: number; total_days: number; hours: number; streak: number; last_active_at: string | null };

/** بيحدّث صفّي أنا في كل تحدي أنا فيه (النسبة والسلسلة والاسم والشخصية) */
export async function syncMyChallenges() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const uid = user.id;
  const { data: mem } = await sb.from("challenge_members").select("challenge_id").eq("user_id", uid);
  if (!mem?.length) return;
  const ids = mem.map((m) => m.challenge_id);
  const [{ data: chs }, { data: prof }, { paths, progress }, { data: cks }] = await Promise.all([
    sb.from("challenges").select("id,kind,stage_key,start_date,end_date").in("id", ids),
    sb.from("profiles").select("name,avatar").eq("id", uid).maybeSingle(),
    myPaths(),
    sb.from("challenge_checkins").select("challenge_id,day,hours,created_at").eq("user_id", uid).in("challenge_id", ids),
  ]);
  for (const c of chs ?? []) {
    let patch: Record<string, unknown>;
    if (c.kind === "stage") {
      const p = paths.find((x) => x.stageKey === c.stage_key);
      const mine = progress.filter((r) => r.item_key.startsWith(`${c.stage_key}:`));
      patch = {
        score: p && p.totalDays ? Math.round((p.doneDays / p.totalDays) * 100) : 0,
        done_days: p?.doneDays ?? 0, total_days: p?.totalDays ?? 0,
        streak: streak(mine.map((r) => r.done_at)),
        last_active_at: mine.map((r) => r.done_at).sort().pop() ?? null,
      };
    } else {
      const mine = (cks ?? []).filter((r) => r.challenge_id === c.id);
      const total = c.start_date && c.end_date ? Math.max(1, Math.round((Date.parse(c.end_date) - Date.parse(c.start_date)) / 86400e3) + 1) : 0;
      patch = {
        score: mine.length, done_days: mine.length, total_days: total,
        hours: mine.reduce((s, r) => s + Number(r.hours ?? 0), 0),
        streak: streak(mine.map((r) => r.day + "T12:00:00Z")),
        last_active_at: mine.map((r) => r.created_at).sort().pop() ?? null,
      };
    }
    await sb.from("challenge_members").update({ ...patch, name: prof?.name ?? "", avatar: prof?.avatar ?? "A1" }).eq("challenge_id", c.id).eq("user_id", uid);
  }
}

export type MyChallenge = { id: string; name: string; kind: "stage" | "free"; rank: number; count: number; me: Member; doneToday: boolean };

/** تحدياتي مع ترتيبي في كل واحد */
export async function myChallenges(): Promise<MyChallenge[]> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return [];
  const { data: mem } = await sb.from("challenge_members").select("*").eq("user_id", user.id);
  if (!mem?.length) return [];
  const ids = mem.map((m) => m.challenge_id);
  const [{ data: chs }, { data: all }] = await Promise.all([
    sb.from("challenges").select("id,name,kind,created_at").in("id", ids).order("created_at", { ascending: false }),
    sb.from("challenge_members").select("*").in("challenge_id", ids),
  ]);
  const today = cairoDay(new Date());
  return (chs ?? []).map((c) => {
    const ms = ((all ?? []) as Member[]).filter((m) => m.challenge_id === c.id).sort((a, b) => b.score - a.score || b.streak - a.streak);
    const me = ms.find((m) => m.user_id === user.id)!;
    return { id: c.id, name: c.name, kind: c.kind, rank: ms.findIndex((m) => m.user_id === user.id) + 1, count: ms.length, me, doneToday: !!me.last_active_at && cairoDay(new Date(me.last_active_at)) === today };
  });
}
