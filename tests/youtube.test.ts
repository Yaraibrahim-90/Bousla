import { test } from "node:test";
import assert from "node:assert/strict";
import { parseYoutubeUrl, isoToSeconds, parseChapters } from "../lib/youtube";

test("روابط", () => {
  assert.deepEqual(parseYoutubeUrl("https://www.youtube.com/playlist?list=PL85D9FC9DFD6B9484"), { playlistId: "PL85D9FC9DFD6B9484" });
  assert.deepEqual(parseYoutubeUrl("https://youtu.be/d5jMNQtW2uk"), { videoId: "d5jMNQtW2uk" });
  assert.deepEqual(parseYoutubeUrl("https://www.youtube.com/watch?v=d5jMNQtW2uk&t=5"), { videoId: "d5jMNQtW2uk" });
  assert.equal(parseYoutubeUrl("javascript:alert(1)"), null);
  assert.equal(parseYoutubeUrl("https://evil.com/watch?v=d5jMNQtW2uk"), null);
});
test("مدة ISO", () => { assert.equal(isoToSeconds("PT1H2M3S"), 3723); assert.equal(isoToSeconds("PT22M"), 1320); assert.equal(isoToSeconds("PT45S"), 45); });
test("فصول", () => {
  const c = parseChapters("مقدمة\n0:00 Intro\n3:20 SELECT\n1:05:10 JOIN\n");
  assert.equal(c?.length, 3); assert.equal(c?.[2].at, 3910);
  assert.equal(parseChapters("3:20 SELECT\n5:00 x\n6:00 y"), undefined);
});
