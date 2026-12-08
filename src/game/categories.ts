import type { CaseResult } from "../runner/types";
import { repairPass, type Comparison } from "./judge";
export const TEST_CATEGORY_IDS = [
  "basic",
  "minimal",
  "boundary",
  "duplicates-negatives",
  "performance",
] as const;
export type TestCategory = (typeof TEST_CATEGORY_IDS)[number];
export const CATEGORY_LABELS: Record<TestCategory, string> = {
  basic: "Basic",
  minimal: "Empty/minimal",
  boundary: "Boundary",
  "duplicates-negatives": "Duplicates/negatives",
  performance: "Performance",
};
export const CATEGORY_SHORT_LABELS: Record<TestCategory, string> = {
  basic: "Basic",
  minimal: "Min.",
  boundary: "Edge",
  "duplicates-negatives": "Odd",
  performance: "Perf.",
};
export type CategorySummary = {
  category: TestCategory;
  status: "pass" | "partial" | "fail" | "timeout";
  passed: number;
  total: number;
};
export function summarizeCategories(
  tests: { category: TestCategory; expected: unknown; args?: unknown[] }[],
  results: CaseResult[],
  comparison: Comparison = "exact",
): CategorySummary[] {
  return TEST_CATEGORY_IDS.map((category) => {
    const indices = tests.flatMap((test, i) =>
      test.category === category ? [i] : [],
    );
    const passed = indices.filter(
      (i) =>
        results[i] &&
        repairPass(results[i], tests[i].expected, comparison, tests[i].args),
    ).length;
    const timedOut = indices.some((i) => results[i]?.timedOut);
    return {
      category,
      passed,
      total: indices.length,
      status: timedOut
        ? "timeout"
        : indices.length > 0 && passed === indices.length
          ? "pass"
          : passed === 0
            ? "fail"
            : "partial",
    };
  });
}
export const categoryEmoji = (status: CategorySummary["status"]) =>
  status === "pass" ? "🟩" : status === "fail" ? "🟥" : "🟨";
