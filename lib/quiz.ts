export type QOption = { id: string; question_id: string; text: string; scores: Record<string, number> };
export type Ranked = { slug: string; score: number; pct: number; reasons: string[] };

/** أعلى نقاط ممكنة لكل slug = مجموع أعلى اختيار في كل سؤال */
export function maxPerSlug(options: QOption[]) {
  const byQ = new Map<string, QOption[]>();
  for (const o of options) byQ.set(o.question_id, [...(byQ.get(o.question_id) ?? []), o]);
  const max: Record<string, number> = {};
  for (const list of byQ.values()) {
    const m: Record<string, number> = {};
    for (const o of list) for (const [k, v] of Object.entries(o.scores)) m[k] = Math.max(m[k] ?? 0, Number(v) || 0);
    for (const [k, v] of Object.entries(m)) max[k] = (max[k] ?? 0) + v;
  }
  return max;
}

/** بيرتّب المجالات المتاحة بس (slugs) بنسبة النقاط على أعلى نقاط ممكنة، مع أسباب = نص الاختيارات اللي ساهمت */
export function rank(scores: Record<string, number>, options: QOption[], chosen: string[], available: string[], top = 3): Ranked[] {
  const max = maxPerSlug(options);
  const picked = options.filter((o) => chosen.includes(o.id));
  return available
    .map((slug) => {
      const score = Number(scores[slug] ?? 0);
      const pct = max[slug] ? Math.round((score / max[slug]) * 100) : 0;
      return { slug, score, pct, reasons: picked.filter((o) => (o.scores[slug] ?? 0) > 0).map((o) => o.text).slice(0, 3) };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.pct - a.pct || b.score - a.score)
    .slice(0, top);
}

/** "python:3, ui-design:2" → { python: 3, "ui-design": 2 } (null لو الصيغة غلط) */
export function parseScores(t: string): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const part of t.split(/[,،\n]/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^([a-z0-9-]{2,40})\s*[:=]\s*(\d{1,2})$/);
    if (!m) return null;
    out[m[1]] = Number(m[2]);
  }
  return out;
}
export const scoresText = (s: Record<string, number>) => Object.entries(s).map(([k, v]) => `${k}:${v}`).join(", ");
