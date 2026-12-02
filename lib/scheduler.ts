import type { TStage } from "./schema";

export type Item = { id: string; kind: "فيديو" | "موقع" | "كتاب" | "أسئلة"; title: string; minutes: number; topic: string; estimated: boolean };
export type Day = { n: number; topic: string; items: Item[]; minutes: number };

const KIND = { video: "فيديو", playlist: "فيديو", website: "موقع", book: "كتاب" } as const;

/** يرتّب الأجزاء: لكل موضوع بالترتيب → فيديو ثم موقع ثم كتاب ثم أسئلة */
export function buildItems(stage: TStage): Item[] {
  const order = { "فيديو": 0, "موقع": 1, "كتاب": 2, "أسئلة": 3 } as const;
  const out: Item[] = [];
  for (const t of stage.topics) {
    const items: Item[] = [];
    for (const s of stage.sources)
      for (const p of s.parts)
        if (p.topic === t.id) items.push({ id: p.id, kind: KIND[s.type], title: p.title, minutes: p.minutes, topic: t.id, estimated: p.estimated || !s.verified });
    for (const c of stage.checks)
      if (c.topic === t.id) items.push({ id: c.id, kind: "أسئلة", title: c.question, minutes: c.minutes, topic: t.id, estimated: false });
    items.sort((a, b) => order[a.kind] - order[b.kind]);
    out.push(...items.filter((i) => i.minutes > 0));
  }
  return out;
}

/** يوزّع على أيام. كل يوم ≤ dailyMinutes. جزء أكبر من اليوم بيتقسّم على أيام (نفس العنوان + "تكملة"). */
export function scheduleByDaily(items: Item[], dailyMinutes: number): Day[] {
  if (!(dailyMinutes >= 10)) throw new Error("الوقت اليومي لازم 10 دقايق على الأقل");
  const days: Day[] = [];
  let cur: Day | null = null;
  const topicTotal: Record<string, number> = {};
  for (const it of items) topicTotal[it.topic] = (topicTotal[it.topic] ?? 0) + it.minutes;
  const open = (topic: string) => { cur = { n: days.length + 1, topic, items: [], minutes: 0 }; days.push(cur); return cur; };
  for (const it of items) {
    let left = it.minutes;
    let part = 1;
    while (left > 0) {
      let d: Day = cur ?? open(it.topic);
      let room = dailyMinutes - d.minutes;
      // الموضوع الجديد يبدأ في يوم جديد إلا لو هيتحشر كله أو المكان المتبقي 30 دقيقة أو أكتر
      const startsNew = d.topic !== it.topic && !d.items.some((x) => x.topic === it.topic) && topicTotal[it.topic] > room && room < 30;
      if (room < Math.min(left, 10) || startsNew) { d = open(it.topic); room = dailyMinutes; }
      const take = Math.min(left, room);
      d.items.push({ ...it, id: part === 1 && take === it.minutes ? it.id : `${it.id}#${part}`, minutes: take, title: part === 1 ? it.title : `${it.title} (تكملة)` });
      d.minutes += take; left -= take; part++;
    }
  }
  return days;
}

/** "خلّصها في N يوم": يجيب أصغر وقت يومي يكفي */
export function scheduleByDays(items: Item[], targetDays: number): { dailyMinutes: number; days: Day[] } {
  const total = items.reduce((s, i) => s + i.minutes, 0);
  let m = Math.max(10, Math.ceil(total / targetDays / 5) * 5);
  for (;;) {
    const days = scheduleByDaily(items, m);
    if (days.length <= targetDays || m > 600) return { dailyMinutes: m, days };
    m += 5;
  }
}

/** يقسّم الأيام لأسابيع بعدد أيام الدراسة في الأسبوع */
export function toWeeks(days: Day[], perWeek = 5): Day[][] {
  const w: Day[][] = [];
  for (let i = 0; i < days.length; i += perWeek) w.push(days.slice(i, i + perWeek));
  return w;
}

export const totalMinutes = (items: Item[]) => items.reduce((s, i) => s + i.minutes, 0);
