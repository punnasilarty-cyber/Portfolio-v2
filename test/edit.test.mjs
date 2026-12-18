import test from "node:test";
import assert from "node:assert/strict";
import { setIn, blank, editText } from "../src/edit-utils.js";

test("setIn copies, does not mutate", () => {
  const a = { x: [{ y: 1 }] };
  const b = setIn(a, ["x", 0, "y"], 2);
  assert.equal(b.x[0].y, 2);
  assert.equal(a.x[0].y, 1);
});

test("blank keeps shape", () => {
  assert.deepEqual(blank({ a: "x", b: 3, c: ["q"], d: true }), { a: "", b: 0, c: [], d: false });
});

test("editText moves the translation with the text", () => {
  const d = { t: "ก", en: { ก: "A" } };
  assert.deepEqual(editText(d, ["t"], "กข"), { t: "กข", en: { กข: "A" } });
});

test("editText keeps a translation still used elsewhere", () => {
  const d = { t: "ก", u: "ก", en: { ก: "A" } };
  assert.deepEqual(editText(d, ["t"], "ข").en, { ก: "A", ข: "A" });
});
