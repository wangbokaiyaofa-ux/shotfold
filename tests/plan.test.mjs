import test from "node:test";
import assert from "node:assert/strict";
import { assess, seed, documentText, sheet, scene } from "../src/plan.mjs";
test("revises only SF-01 and keeps notes and constraints", () => {
  const b = { ...seed, notes: ["Keep stripes visible", "Side light", "Ivory"] };
  for (const raw of [
    "Hangs without taking up space",
    "Hangs clear of the counter",
    "挂起来不占地方",
    "show the sewn loop",
  ]) {
    const { next } = assess(raw, b);
    assert.equal(next.hero, "hang");
    assert.deepEqual(next.locks, b.locks);
    assert.deepEqual(sheet(next).slice(1), sheet(b).slice(1));
    assert.deepEqual(next.notes, b.notes);
    assert.equal(assess("portable", next).next.hero, "pack");
  }
});
test("evidence route has no apply action", () => {
  for (const raw of [
    "dries twice as fast",
    "2x faster",
    "吸水快两倍",
    "快干",
    "50% quicker",
    "twice as absorbent",
  ]) {
    const r = assess(raw, seed);
    assert.equal(r.kind, "evidence");
    assert.equal(r.change, null);
    assert.doesNotMatch(scene(seed, 0, r), /Difference\(/);
  }
});
test("mixed request separates staging from a rejected comparison", () => {
  const b = assess("show the sewn loop and call it 2× faster.", seed);
  assert.equal(b.kind, "evidence");
  const { next } = b.change;
  assert.equal(next.hero, "hang");
  assert.deepEqual(sheet(seed).slice(1), sheet(next).slice(1));
  assert.deepEqual(
    sheet(next).map((x) => x.id),
    ["SF-01", "SF-02", "SF-03"],
  );
  assert.doesNotMatch(
    documentText(next, 2) + JSON.stringify(sheet(next)) + scene(seed, 0, b),
    /2×|faster|call it/,
  );
});
test("no unsupported input goes into the program", () => {
  for (const input of [
    "",
    "ultramarine",
    '")\nroot = Studio([])',
    "never hang it",
  ]) {
    const r = assess(input, seed);
    assert.ok(["blank", "clarify"].includes(r.kind));
    assert.doesNotMatch(
      scene(seed, 0, r),
      /ultramarine|Studio\(\[\]\)|never hang/,
    );
  }
});
