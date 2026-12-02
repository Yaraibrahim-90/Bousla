import { NextResponse } from "next/server";
import { syncMyChallenges } from "@/lib/challenges";

export async function POST() {
  try { await syncMyChallenges(); } catch { /* مش مهم */ }
  return NextResponse.json({ ok: true });
}
