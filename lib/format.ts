export const LEVELS = { beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم" } as const;
export type Level = keyof typeof LEVELS;
export function compact(n?: number): string {
  if (!n && n !== 0) return "";
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}
export const thumbOf = (videoId?: string) => (videoId && /^[\w-]{11}$/.test(videoId) ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : undefined);
export const hoursText = (min: number) => `${Math.max(0.1, Math.round(min / 6) / 10)} ساعة`;
