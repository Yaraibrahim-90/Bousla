import { test } from "node:test";
import assert from "node:assert/strict";
import { compact, thumbOf } from "../lib/format";
test("تنسيق الأرقام والصورة", () => { assert.equal(compact(12300), "12.3K"); assert.equal(compact(2_000_000), "2M"); assert.equal(thumbOf("d5jMNQtW2uk"), "https://i.ytimg.com/vi/d5jMNQtW2uk/mqdefault.jpg"); assert.equal(thumbOf("../x"), undefined); });
