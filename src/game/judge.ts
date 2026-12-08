import type { CaseResult } from "../runner/types";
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
export const repairPass = (result: CaseResult, expected: unknown) =>
  result.ok && equal(result.output, expected);
export const breakPass = (buggy: CaseResult, reference: CaseResult) =>
  reference.ok && (!buggy.ok || !equal(buggy.output, reference.output));
