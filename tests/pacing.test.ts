import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPlan, daysForDaily, dailyForDays, totalMinutes, type PlanSource } from "../lib/pacing";

const playlist: PlanSource = { id: "v", type: "playlist", title: "pl", url: "https://x", parts: Array.from({ length: 10 }, (_, i) => ({ id: `v${i}`, title: `فيديو ${i + 1}`, minutes: 20, seconds: 1200, videoId: `vid${i}` })) };
const book: PlanSource = { id: "b", type: "book", title: "book", url: "https://b", parts: [{ id: "c1", title: "فصل 1", minutes: 45, pages: [1, 30] }, { id: "c2", title: "فصل 2", minutes: 30, pages: [31, 50] }] };
const site: PlanSource = { id: "s", type: "website", title: "site", url: "https://s", parts: Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, title: `درس ${i + 1}`, minutes: 15 })) };
const all = [playlist, book, site];

test("عدد الأيام من الوقت اليومي", () => { assert.equal(totalMinutes(all), 200 + 75 + 180); assert.equal(daysForDaily(all, 60), 8); assert.equal(dailyForDays(all, 10), 46); });
test("الفيديو بيتوزّع كله من غير ما دقيقة تضيع", () => {
  const plan = buildPlan(all, 8);
  const v = plan.flatMap((d) => d.tasks).filter((t) => t.kind === "فيديو").reduce((s, t) => s + t.minutes, 0);
  assert.ok(Math.abs(v - 200) <= 8, `فيديو ${v}`);
});
test("صفحات الكتاب متصلة وبتغطي الكل", () => {
  const pages: number[] = [];
  for (const d of buildPlan(all, 8)) for (const t of d.tasks.filter((x) => x.kind === "كتاب")) {
    const m = /من صفحة (\d+) لـ (\d+)/.exec(t.detail) ?? /صفحة (\d+)/.exec(t.detail)!;
    const a = +m[1], b = +(m[2] ?? m[1]);
    for (let p = a; p <= b; p++) pages.push(p);
  }
  assert.equal(new Set(pages).size, 50);
  assert.equal(Math.min(...pages), 1); assert.equal(Math.max(...pages), 50);
});
test("كل درس موقع بيظهر مرة واحدة", () => {
  const t = buildPlan(all, 8).flatMap((d) => d.tasks).filter((x) => x.kind === "موقع").map((x) => x.title);
  assert.equal(t.length, 12); assert.equal(new Set(t).size, 12);
});
test("فيديو واحد طويل بيتقسّم بتوقيتات", () => {
  const one: PlanSource = { id: "o", type: "video", title: "طويل", url: "https://y", parts: [{ id: "o1", title: "كورس", minutes: 120, seconds: 7200, videoId: "abc12345678" }] };
  const p = buildPlan([one], 4);
  assert.equal(p.length, 4);
  assert.match(p[1].tasks[0].detail, /من 30:00 لحد 1:00:00/);
  assert.match(p[1].tasks[0].link!, /t=1800/);
});
test("فصول الفيديو بتشد القطع", () => {
  const one: PlanSource = { id: "o", type: "video", title: "t", url: "https://y", parts: [{ id: "o1", title: "كورس", minutes: 100, seconds: 6000, videoId: "abc12345678", chapters: [{ at: 0, title: "a" }, { at: 1500, title: "b" }, { at: 3100, title: "c" }, { at: 4600, title: "d" }] }] };
  const p = buildPlan([one], 2);
  assert.match(p[0].tasks[0].detail, /لحد 51:40|لحد 50:00/);
});
test("الفيديو بيرجّع بيانات التشغيل داخل التطبيق", () => {
  const one: PlanSource = { id: "o", type: "video", title: "t", url: "https://y", parts: [{ id: "o1", title: "كورس", minutes: 120, seconds: 7200, videoId: "abc12345678", embeddable: true }] };
  const t = buildPlan([one], 4)[1].tasks[0];
  assert.equal(t.video?.start, 1800); assert.equal(t.video?.end, 3600); assert.equal(t.video?.embeddable, true);
});
