import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type YtPlaylistItem = {
  contentDetails?: { videoId?: string };
  snippet?: { title?: string; resourceId?: { videoId?: string } };
};

type YtVideo = {
  id: string;
  snippet?: { title?: string };
  contentDetails?: { duration?: string };
};

function parseIsoDuration(value: string | undefined): number {
  if (!value) return 0;
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!match) return 0;
  const [, d, h, m, s] = match;
  return (
    Number(d ?? 0) * 86400 + Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0)
  );
}

function playlistIdFrom(input: string | null): string | null {
  if (!input) return null;
  try {
    const url = new URL(input);
    const list = url.searchParams.get("list");
    if (list) return list;
  } catch {
    // not a URL: treat it as a bare playlist id
  }
  if (/^[A-Za-z0-9_-]{10,}$/.test(input)) return input;
  return null;
}

export async function GET(request: Request) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "YOUTUBE_API_KEY مش موجود. ضيفه في .env.local (أو في إعدادات Vercel) وأعد تشغيل السيرفر.",
      },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  const playlistId = playlistIdFrom(searchParams.get("url") ?? searchParams.get("playlistId"));
  if (!playlistId) {
    return NextResponse.json(
      { error: "ابعت لينك بلايليست يوتيوب فيه list= أو ID بلايليست." },
      { status: 400 },
    );
  }

  try {
    const items: { videoId: string; title: string }[] = [];
    let pageToken: string | undefined;
    let pages = 0;

    while (pages < 4) {
      const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
      url.searchParams.set("part", "snippet,contentDetails");
      url.searchParams.set("maxResults", "50");
      url.searchParams.set("playlistId", playlistId);
      url.searchParams.set("key", apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const response = await fetch(url, { cache: "no-store" });
      const body = (await response.json()) as {
        items?: YtPlaylistItem[];
        nextPageToken?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        return NextResponse.json(
          { error: body.error?.message ?? "يوتيوب رفض الطلب.", playlistId },
          { status: 502 },
        );
      }

      for (const item of body.items ?? []) {
        const videoId = item.contentDetails?.videoId ?? item.snippet?.resourceId?.videoId;
        if (!videoId) continue;
        items.push({ videoId, title: item.snippet?.title ?? "" });
      }

      pageToken = body.nextPageToken;
      pages += 1;
      if (!pageToken) break;
    }

    const durations = new Map<string, number>();
    for (let index = 0; index < items.length; index += 50) {
      const batch = items.slice(index, index + 50).map((item) => item.videoId);
      const url = new URL("https://www.googleapis.com/youtube/v3/videos");
      url.searchParams.set("part", "contentDetails,snippet");
      url.searchParams.set("id", batch.join(","));
      url.searchParams.set("key", apiKey);
      const response = await fetch(url, { cache: "no-store" });
      const body = (await response.json()) as { items?: YtVideo[] };
      for (const video of body.items ?? []) {
        durations.set(video.id, Math.round(parseIsoDuration(video.contentDetails?.duration) / 60));
      }
    }

    const videos = items.map((item, index) => ({
      ord: index + 1,
      videoId: item.videoId,
      title: item.title,
      minutes: durations.get(item.videoId) ?? null,
      url: `https://www.youtube.com/watch?v=${item.videoId}`,
    }));

    return NextResponse.json({
      playlistId,
      count: videos.length,
      totalMinutes: videos.reduce((sum, video) => sum + (video.minutes ?? 0), 0),
      videos,
      // ready to paste into the admin "parts" box: العنوان | الدقايق
      partsText: videos.map((video) => `${video.title} | ${video.minutes ?? 0}`).join("\n"),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "مشكلة في الاتصال بيوتيوب." },
      { status: 500 },
    );
  }
}
