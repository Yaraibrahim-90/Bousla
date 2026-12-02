export type YtPart = { id: string; title: string; seconds: number; minutes: number; videoId: string; embeddable?: boolean; chapters?: { at: number; title: string }[]; topic: string | null };
export type YtResult = { kind: "playlist" | "video"; title: string; channel: string; views?: number; likes?: number; parts: YtPart[] };

export function parseYoutubeUrl(raw: string): { playlistId?: string; videoId?: string } | null {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtu.be") { const v = u.pathname.slice(1); return /^[\w-]{11}$/.test(v) ? { videoId: v } : null; }
  if (host !== "youtube.com") return null;
  const list = u.searchParams.get("list"), v = u.searchParams.get("v");
  if (list && /^[\w-]{10,64}$/.test(list)) return { playlistId: list };
  if (v && /^[\w-]{11}$/.test(v)) return { videoId: v };
  return null;
}

export function isoToSeconds(iso: string): number {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  return (+(m[1] || 0)) * 86400 + (+(m[2] || 0)) * 3600 + (+(m[3] || 0)) * 60 + +(m[4] || 0);
}

/** فصول من وصف الفيديو: سطور زي "12:30 JOIN". لازم تبدأ من 0:00 وتكون 3 على الأقل. */
export function parseChapters(desc: string): { at: number; title: string }[] | undefined {
  const out: { at: number; title: string }[] = [];
  for (const line of desc.split("\n")) {
    const m = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s*[-–—:)\]]*\s*(.+?)\s*$/.exec(line);
    if (m) out.push({ at: (+(m[1] || 0)) * 3600 + +m[2] * 60 + +m[3], title: m[4].slice(0, 120) });
  }
  if (out.length < 3 || out[0].at !== 0) return undefined;
  for (let i = 1; i < out.length; i++) if (out[i].at <= out[i - 1].at) return undefined;
  return out;
}

async function yt<T>(path: string, params: Record<string, string>, key: string): Promise<T> {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", key);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`YouTube API ${res.status}`);
  return (await res.json()) as T;
}

type VideoItem = { id: string; snippet: { title: string; description: string; channelTitle: string }; contentDetails: { duration: string }; statistics?: { viewCount?: string; likeCount?: string }; status?: { embeddable?: boolean } };

export async function fetchYoutube(raw: string, key: string): Promise<YtResult> {
  const p = parseYoutubeUrl(raw);
  if (!p) throw new Error("رابط يوتيوب غير صالح");
  let ids: string[] = [];
  let title = "", channel = "";
  let kind: "playlist" | "video" = "video";
  if (p.playlistId) {
    kind = "playlist";
    const pl = await yt<{ items: { snippet: { title: string; channelTitle: string } }[] }>("playlists", { part: "snippet", id: p.playlistId }, key);
    if (!pl.items?.length) throw new Error("البلاي ليست مش موجودة أو خاصة");
    title = pl.items[0].snippet.title; channel = pl.items[0].snippet.channelTitle;
    let token = "";
    for (let page = 0; page < 6; page++) {
      const r = await yt<{ items: { contentDetails: { videoId: string } }[]; nextPageToken?: string }>("playlistItems", { part: "contentDetails", playlistId: p.playlistId, maxResults: "50", ...(token ? { pageToken: token } : {}) }, key);
      ids.push(...r.items.map((i) => i.contentDetails.videoId));
      if (!r.nextPageToken) break;
      token = r.nextPageToken;
    }
  } else ids = [p.videoId!];
  ids = ids.slice(0, 300);
  const videos: VideoItem[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await yt<{ items: VideoItem[] }>("videos", { part: "snippet,contentDetails,statistics,status", id: ids.slice(i, i + 50).join(",") }, key);
    videos.push(...r.items);
  }
  const byId = new Map(videos.map((v) => [v.id, v]));
  const parts: YtPart[] = ids.filter((id) => byId.has(id)).map((id) => {
    const v = byId.get(id)!;
    const seconds = isoToSeconds(v.contentDetails.duration);
    return { id, videoId: id, embeddable: v.status?.embeddable !== false, title: v.snippet.title.slice(0, 200), seconds, minutes: Math.max(1, Math.round(seconds / 60)), chapters: kind === "video" ? parseChapters(v.snippet.description) : undefined, topic: null };
  });
  if (kind === "video") { const v = videos[0]; title = v.snippet.title; channel = v.snippet.channelTitle; }
  const first = byId.get(ids[0]);
  return { kind, title: title.slice(0, 200), channel, views: first?.statistics?.viewCount ? +first.statistics.viewCount : undefined, likes: first?.statistics?.likeCount ? +first.statistics.likeCount : undefined, parts };
}
