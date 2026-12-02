import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { fetchYoutube } from "@/lib/youtube";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "غير مسموح" }, { status: 403 });
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return NextResponse.json({ error: "YOUTUBE_API_KEY ناقص في .env.local" }, { status: 500 });
  const url = new URL(req.url).searchParams.get("url") || "";
  try {
    return NextResponse.json(await fetchYoutube(url, key));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "حصلت مشكلة" }, { status: 400 });
  }
}
