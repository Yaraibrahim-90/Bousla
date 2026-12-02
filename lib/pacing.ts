// تقسيم نسبي: كل المصادر اللي الطالب اختارها بتخلص في نفس اليوم الأخير،
// وكل يوم ياخد حصته من كل مصدر (فيديو من/إلى، صفحات من/إلى، دروس).
export type SrcPart = { id: string; title: string; minutes: number; seconds?: number; videoId?: string; embeddable?: boolean; pages?: [number, number]; chapters?: { at: number; title: string }[] };
export type PlanSource = { id: string; type: "video" | "playlist" | "website" | "book"; title: string; url: string; parts: SrcPart[] };
export type Task = { key: string; kind: "فيديو" | "موقع" | "كتاب"; sourceTitle: string; title: string; detail: string; minutes: number; link?: string; video?: { id: string; start?: number; end?: number; embeddable: boolean } };
export type PlanDay = { n: number; tasks: Task[]; minutes: number };

const partMin = (p: SrcPart) => (p.seconds ? p.seconds / 60 : p.minutes);
export const sourceMinutes = (s: PlanSource) => s.parts.reduce((t, p) => t + partMin(p), 0);
export const totalMinutes = (ss: PlanSource[]) => ss.reduce((t, s) => t + sourceMinutes(s), 0);

export function fmtTime(sec: number): string {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

export const daysForDaily = (ss: PlanSource[], dailyMinutes: number) => Math.max(1, Math.ceil(totalMinutes(ss) / Math.max(10, dailyMinutes)));
export const dailyForDays = (ss: PlanSource[], days: number) => Math.ceil(totalMinutes(ss) / Math.max(1, days));

/** نقط القطع بين الأيام (بالدقايق). لو الفيديو واحد وله فصول، القطع بيتشد لأقرب فصل (±4 دقايق). */
function cuts(s: PlanSource, N: number): number[] {
  const T = sourceMinutes(s);
  const c = Array.from({ length: N + 1 }, (_, i) => (T * i) / N);
  const ch = s.parts.length === 1 ? s.parts[0].chapters : undefined;
  if (ch) {
    for (let i = 1; i < N; i++) {
      const near = ch.map((x) => x.at / 60).reduce((b, x) => (Math.abs(x - c[i]) < Math.abs(b - c[i]) ? x : b), Infinity);
      if (Math.abs(near - c[i]) <= 4 && near > c[i - 1] && near < T) c[i] = near;
    }
    for (let i = 1; i < N; i++) if (c[i] <= c[i - 1]) c[i] = c[i - 1] + 0.001;
  }
  return c;
}

function sliceSource(s: PlanSource, a: number, b: number, day: number): Task[] {
  const out: Task[] = [];
  let start = 0, idx = 0;
  for (const p of s.parts) {
    const m = partMin(p), end = start + m;
    const kindOf = s.type === "book" ? "كتاب" : s.type === "website" ? "موقع" : "فيديو";
    if (s.type === "website") {
      const mid = start + m / 2;
      if (mid >= a && mid < b) out.push({ key: `d${day}:${s.id}:${idx}`, kind: "موقع", sourceTitle: s.title, title: p.title, detail: "تمرين وتطبيق", minutes: Math.max(1, Math.round(m)), link: s.url });
    } else {
      const lo = Math.max(a, start), hi = Math.min(b, end);
      if (hi - lo >= 0.75) {
        const f0 = (lo - start) / m, f1 = (hi - start) / m;
        if (s.type === "book" && p.pages) {
          const len = p.pages[1] - p.pages[0] + 1;
          const p0 = p.pages[0] + Math.min(len - 1, Math.round(f0 * len));
          const p1 = Math.max(p0, p.pages[0] + Math.round(f1 * len) - 1);
          out.push({ key: `d${day}:${s.id}:${idx}`, kind: kindOf, sourceTitle: s.title, title: p.title, detail: p0 === p1 ? `صفحة ${p0}` : `من صفحة ${p0} لـ ${p1}`, minutes: Math.max(1, Math.round(hi - lo)), link: s.url });
        } else {
          const secs = p.seconds ?? p.minutes * 60;
          const t0 = f0 * secs, t1 = f1 * secs;
          const whole = f0 < 0.01 && f1 > 0.99;
          const link = p.videoId ? `https://www.youtube.com/watch?v=${p.videoId}${whole ? "" : `&t=${Math.floor(t0)}`}` : s.url;
          out.push({ key: `d${day}:${s.id}:${idx}`, kind: kindOf, sourceTitle: s.title, title: p.title, detail: whole ? "الفيديو كامل" : `من ${fmtTime(t0)} لحد ${fmtTime(t1)}`, minutes: Math.max(1, Math.round(hi - lo)), link, video: p.videoId ? { id: p.videoId, start: whole ? undefined : Math.floor(t0), end: whole ? undefined : Math.ceil(t1), embeddable: p.embeddable !== false } : undefined });
        }
      }
    }
    start = end; idx++;
  }
  return out;
}

export function buildPlan(ss: PlanSource[], days: number): PlanDay[] {
  const N = Math.max(1, Math.floor(days));
  const all = ss.map((s) => ({ s, c: cuts(s, N) }));
  const order = { "فيديو": 0, "موقع": 1, "كتاب": 2 } as const;
  return Array.from({ length: N }, (_, i) => {
    const tasks = all.flatMap(({ s, c }) => sliceSource(s, c[i], c[i + 1], i + 1)).sort((x, y) => order[x.kind] - order[y.kind]);
    return { n: i + 1, tasks, minutes: tasks.reduce((t, x) => t + x.minutes, 0) };
  });
}

export const toWeeks = (days: PlanDay[], perWeek = 5) => Array.from({ length: Math.ceil(days.length / perWeek) }, (_, i) => days.slice(i * perWeek, (i + 1) * perWeek));
