import test from "node:test";
import assert from "node:assert/strict";
import { setIn, blank, editText, mergeSite, swapStrings } from "../src/edit-utils.js";
import { seal, unseal } from "../src/vault.js";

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

test("mergeSite keeps saved values and fills missing fields", () => {
  const d = { profile: { name: "a", intro: "i" }, ui: {}, show: { survey: false }, survey: {}, learning: {}, en: { ก: "A" }, works: [] };
  const m = mergeSite(d, { profile: { name: "b" }, en: { ข: "B" }, works: [{ title: "w" }] });
  assert.deepEqual(m.profile, { name: "b", intro: "i" });
  assert.deepEqual(m.en, { ก: "A", ข: "B" });
  assert.equal(m.works[0].title, "w");
  assert.deepEqual(m.works[0].more, []);
});

test("swapStrings replaces nested paths", () => {
  assert.deepEqual(swapStrings({ a: ["x", { b: "x" }], n: 1 }, { x: "y" }), { a: ["y", { b: "y" }], n: 1 });
});

test("vault opens only with the same username and password", async () => {
  const sealed = await seal("secret", "Ty", "a long password");
  assert.equal(await unseal(sealed, "ty", "a long password"), "secret");
  await assert.rejects(unseal(sealed, "ty", "wrong password"));
});
