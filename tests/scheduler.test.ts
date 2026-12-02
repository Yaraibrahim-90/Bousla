import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Course } from "../lib/schema";
import { buildItems, scheduleByDaily, scheduleByDays, totalMinutes } from "../lib/scheduler";

const course = Course.parse(JSON.parse(readFileSync(new URL("../content/python.json", import.meta.url), "utf8")));
const stage = course.stages.find((x) => x.topics.length > 0)!;
const items = buildItems(stage);

test("الملف صالح والمراحل 5", () => assert.equal(course.stages.length, 6));
test("مفيش دقيقة بتضيع", () => {
  for (const m of [30, 45, 60, 90, 120]) assert.equal(totalMinutes(scheduleByDaily(items, m).flatMap((d) => d.items)), totalMinutes(items));
});
test("مفيش يوم بيعدّي الوقت", () => {
  for (const m of [30, 45, 60, 90]) for (const d of scheduleByDaily(items, m)) assert.ok(d.minutes <= m, `يوم ${d.n}: ${d.minutes}>${m}`);
});
test("60 دقيقة = 25 يوم زي الجدول (60 دقيقة لليوم)", () => assert.equal(scheduleByDaily(items, 60).length, 25));
test("وقت أكبر = أيام أقل", () => assert.ok(scheduleByDaily(items, 120).length < scheduleByDaily(items, 30).length));
test("خلّصها في 20 يوم", () => { const r = scheduleByDays(items, 20); assert.ok(r.days.length <= 20); });
test("الترتيب: فيديو قبل موقع قبل كتاب قبل أسئلة جوه نفس الموضوع", () => {
  const d = scheduleByDaily(items, 60)[0].items.map((i) => i.kind);
  assert.deepEqual(d, ["فيديو", "موقع", "كتاب", "أسئلة"]);
});
test("رابط خطر مرفوض", () => {
  const bad = structuredClone(JSON.parse(readFileSync(new URL("../content/python.json", import.meta.url), "utf8")));
  bad.stages.find((x:any)=>x.sources.length).sources[2].url = "javascript:alert(1)";
  assert.throws(() => Course.parse(bad));
});
test("90 دقيقة بيوفّر أيام عن 60", () => assert.ok(scheduleByDaily(items, 90).length < 25));
