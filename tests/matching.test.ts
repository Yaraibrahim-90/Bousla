import { test } from "node:test";
import assert from "node:assert/strict";
import { matchFields } from "../lib/fields";

test("جداول وترتيب → تحليل البيانات أولاً", () => {
  const m = matchFields(["بحب أرتب الأشياء وأعمل جداول", "ساعات بفضل أرسم أو أعمل حاجات على الكمبيوتر"]);
  assert.equal(m[0].field.id, "data");
  assert.ok(m.some((x) => x.field.id === "ui"));
});
test("بيرجّع 3 دايماً حتى من غير كلمات", () => {
  const m = matchFields(["مش عارف"]);
  assert.equal(m.length, 3);
  assert.equal(m[0].field.id, "data"); // الجاهز الأول عند التعادل
});
test("تشكيل وهمزات مش بتفرق", () => assert.equal(matchFields(["أُحِبُّ الأمان والاختراق"])[0].field.id, "cyber"));
