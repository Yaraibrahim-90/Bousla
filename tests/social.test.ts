import test from "node:test";
import assert from "node:assert/strict";
import { bestStreak, cairoDay, streak } from "../lib/myprogress";
import { ago } from "../lib/ago";

test("cairoDay بيحسب بتوقيت القاهرة", () => {
  assert.equal(cairoDay(new Date("2026-11-20T22:30:00Z")), "2026-11-21");
  assert.equal(cairoDay(new Date("2026-11-20T10:00:00Z")), "2026-11-20");
});
test("bestStreak: أطول سلسلة", () => {
  const d = ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-05", "2026-11-06"].map((x) => x + "T12:00:00Z");
  assert.equal(bestStreak(d), 3);
  assert.equal(bestStreak([]), 0);
});
test("streak: النهاردة أو إمبارح بيحسبوا", () => {
  const now = Date.now();
  const iso = (n: number) => new Date(now - n * 86400e3).toISOString();
  assert.equal(streak([iso(0), iso(1), iso(2)]), 3);
  assert.equal(streak([iso(1), iso(2)]), 2);
  assert.equal(streak([iso(3)]), 0);
});
test("ago بالعربي", () => {
  const n = Date.parse("2026-11-21T12:00:00Z");
  assert.equal(ago("2026-11-21T11:59:30Z", n), "دلوقتي");
  assert.equal(ago("2026-11-21T10:00:00Z", n), "من ساعتين");
  assert.equal(ago("2026-11-19T12:00:00Z", n), "من يومين");
});
