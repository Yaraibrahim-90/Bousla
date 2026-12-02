import test from "node:test";
import assert from "node:assert/strict";
import { maxPerSlug, parseScores, rank, type QOption } from "../lib/quiz";

const opts: QOption[] = [
  { id: "a", question_id: "q1", text: "أرقام", scores: { data: 3, ai: 1 } },
  { id: "b", question_id: "q1", text: "تصميم", scores: { ui: 3 } },
  { id: "c", question_id: "q2", text: "خطوات", scores: { data: 1, ai: 2 } },
  { id: "d", question_id: "q2", text: "ناس", scores: { ui: 1 } },
];
test("max per slug", () => assert.deepEqual(maxPerSlug(opts), { data: 4, ai: 3, ui: 4 }));
test("rank uses only available fields and pct", () => {
  const r = rank({ data: 4, ai: 3, ui: 0 }, opts, ["a", "c"], ["data", "ui"]);
  assert.equal(r.length, 1);
  assert.equal(r[0].slug, "data");
  assert.equal(r[0].pct, 100);
  assert.deepEqual(r[0].reasons, ["أرقام", "خطوات"]);
});
test("parse scores", () => {
  assert.deepEqual(parseScores("python:3, ui-design:2"), { python: 3, "ui-design": 2 });
  assert.equal(parseScores("python 3"), null);
  assert.deepEqual(parseScores(""), {});
});
