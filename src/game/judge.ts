import type { CaseResult } from "../runner/types";
export const COMPARISONS = [
  "exact",
  "unordered",
  "unordered-nested",
  "adjacency",
  "palindromic-substring",
  "topological-order",
] as const;
export type Comparison = (typeof COMPARISONS)[number];
export function equal(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => equal(x, b[i]));
  if (a && b && typeof a === "object" && typeof b === "object") {
    const aa = a as Record<string, unknown>,
      bb = b as Record<string, unknown>;
    return (
      Object.keys(aa).length === Object.keys(bb).length &&
      Object.keys(aa).every((k) => Object.hasOwn(bb, k) && equal(aa[k], bb[k]))
    );
  }
  return false;
}
function bagEqual(a: unknown[], b: unknown[]): boolean {
  const unused = [...b];
  for (const value of a) {
    const index = unused.findIndex((item) => equal(item, value));
    if (index < 0) return false;
    unused.splice(index, 1);
  }
  return unused.length === 0;
}
export function repairPass(
  result: CaseResult,
  expected: unknown,
  comparison: Comparison = "exact",
  args: unknown[] = [],
): boolean {
  if (!result.ok) return false;
  const actual = result.output;
  if (comparison === "palindromic-substring") {
    return (
      typeof actual === "string" &&
      typeof expected === "string" &&
      typeof args[0] === "string" &&
      actual.length === expected.length &&
      args[0].includes(actual) &&
      actual === [...actual].reverse().join("")
    );
  }
  if (comparison === "topological-order") {
    if (expected === "") return actual === "";
    if (
      typeof actual !== "string" ||
      !Array.isArray(args[0]) ||
      !args[0].every((w) => typeof w === "string")
    )
      return false;
    const words = args[0] as string[],
      letters = new Set(words.join(""));
    if (
      actual.length !== letters.size ||
      new Set(actual).size !== letters.size ||
      [...actual].some((c) => !letters.has(c))
    )
      return false;
    const ranks = new Map([...actual].map((c, i) => [c, i]));
    return words.slice(1).every((b, i) => {
      const a = words[i];
      let j = 0;
      while (j < Math.min(a.length, b.length) && a[j] === b[j]) j++;
      return j === Math.min(a.length, b.length)
        ? a.length <= b.length
        : ranks.get(a[j])! < ranks.get(b[j])!;
    });
  }
  if (comparison === "exact") return equal(actual, expected);
  if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
  if (comparison === "unordered") return bagEqual(actual, expected);
  if (
    actual.length !== expected.length ||
    !actual.every(Array.isArray) ||
    !expected.every(Array.isArray)
  )
    return false;
  if (comparison === "adjacency")
    return actual.every((row, i) => bagEqual(row, expected[i]));
  // Compare nested multisets without discarding duplicate elements or groups.
  const remaining = [...expected];
  for (const row of actual) {
    const i = remaining.findIndex((other) => bagEqual(row, other));
    if (i < 0) return false;
    remaining.splice(i, 1);
  }
  return remaining.length === 0;
}
export const breakPass = (buggy: CaseResult, reference: CaseResult) =>
  reference.ok && (!buggy.ok || !equal(buggy.output, reference.output));
