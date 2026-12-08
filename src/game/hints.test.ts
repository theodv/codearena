import { it, expect } from "vitest";
import { advanceHint } from "./hints";
import { score, sessionSchema } from "./progress";
import { puzzles } from "../puzzles";
import { puzzleSchema } from "../puzzles/schema";
it("escalates on incorrect runs from nudge through fix and caps at tier three", () => {
  let p = { tier: 0, manualUsed: false };
  for (const tier of [1, 2, 3, 3]) {
    p = advanceHint(p, "incorrect-run");
    expect(p).toEqual({ tier, manualUsed: false });
  }
  expect(score(3, p.manualUsed)).toBe(70);
});
it("charges once for early manual reveals and keeps that charge after later failures", () => {
  let p = advanceHint({ tier: 0, manualUsed: false }, "manual");
  p = advanceHint(p, "incorrect-run");
  p = advanceHint(p, "manual");
  expect(p).toEqual({ tier: 3, manualUsed: true });
  expect(score(2, p.manualUsed)).toBe(60);
  expect(advanceHint({ tier: 3, manualUsed: false }, "manual")).toEqual({
    tier: 3,
    manualUsed: false,
  });
});
it("persists unlocked guidance without invalidating older saves", () => {
  const base = { attempts: 1, hint: false, solved: false, code: "", input: "" };
  expect(sessionSchema.parse(base).hintTier).toBeUndefined();
  expect(sessionSchema.parse({ ...base, hintTier: 2 }).hintTier).toBe(2);
  expect(sessionSchema.safeParse({ ...base, hintTier: 4 }).success).toBe(false);
});
it("supplies three original hint tiers for all eight puzzles", () => {
  for (const p of puzzles) {
    expect(p.hints).toHaveLength(3);
    expect(new Set(p.hints.map((h) => h.text)).size).toBe(3);
    expect(p.hints[2].code).toBeTruthy();
  }
});

it("rejects missing hint tiers", () => {
  expect(
    puzzleSchema.safeParse({
      ...puzzles[0],
      hints: puzzles[0].hints.slice(0, 2),
    }).success,
  ).toBe(false);
});
