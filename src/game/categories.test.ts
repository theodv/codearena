import { it, expect } from "vitest";
import { summarizeCategories, TEST_CATEGORY_IDS } from "./categories";
import { puzzles } from "../puzzles";
import type { CaseResult } from "../runner/types";
const tests = TEST_CATEGORY_IDS.flatMap((category) => [
  { category, expected: 1 },
  { category, expected: 2 },
]);
it("keeps five fixed slots and requires every test in a group to pass", () => {
  const results: CaseResult[] = tests.map((t) => ({
    ok: true,
    output: t.expected,
  }));
  results[4] = { ok: true, output: -1 };
  results[5] = { ok: false, error: "bad" };
  results[8] = { ok: false, timedOut: true };
  expect(summarizeCategories(tests, results).map((c) => c.status)).toEqual([
    "pass",
    "pass",
    "fail",
    "pass",
    "timeout",
  ]);
});
it("marks partial groups yellow and missing results as failures", () => {
  const results = tests.map((t) => ({ ok: true, output: t.expected }));
  results[0] = { ok: true, output: 99 };
  expect(summarizeCategories(tests, results)[0]).toMatchObject({
    status: "partial",
    passed: 1,
    total: 2,
  });
  expect(summarizeCategories(tests, []).every((c) => c.status === "fail")).toBe(
    true,
  );
});
it("covers all categories with multiple tests in each puzzle", () => {
  for (const puzzle of puzzles)
    for (const category of TEST_CATEGORY_IDS)
      expect(
        puzzle.tests.filter((t) => t.category === category).length,
      ).toBeGreaterThanOrEqual(2);
});
