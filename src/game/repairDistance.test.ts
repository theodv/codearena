import { it, expect } from "vitest";
import { repairDistance } from "./repairDistance";
import { puzzles } from "../puzzles";
it("counts inserted, deleted and replaced lines without restricting edits", () => {
  expect(repairDistance("a\nb", "a\nc")).toBe(1);
  expect(repairDistance("a", "a\nb\nc")).toBe(2);
  expect(repairDistance("a\nb\nc", "a")).toBe(2);
  expect(repairDistance("a\nb\nc", "x\ny\nz")).toBe(3);
});
it("updates toward and away from a reference and ignores blank lines/comments", () => {
  const p = puzzles[0];
  expect(repairDistance(p.buggyCode, p.referenceCode)).toBe(1);
  expect(repairDistance(p.referenceCode, p.referenceCode)).toBe(0);
  expect(repairDistance("# a comment\n\na  \n", "a")).toBe(0);
  expect(
    repairDistance("def solve():\nreturn 1", "def solve():\n    return 1"),
  ).toBe(1);
});
it("can exceed two moves and recognises arbitrary-length identical programs", () => {
  expect(repairDistance("a\nb\nc\nd", "x\ny\nz\nw")).toBe(4);
  const code = Array.from({ length: 100 }, (_, i) => `x${i} = ${i}`).join("\n");
  expect(repairDistance(code, code)).toBe(0);
});
