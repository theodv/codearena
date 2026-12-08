import { it, expect } from "vitest";
import { parseBreakInput } from "./breakInput";
import { puzzles } from "../puzzles";
it("enforces domain rules so invalid inputs do not earn a break", () => {
  const p = puzzles.find((p) => p.id === "cargo-pair")!;
  expect(() => parseBreakInput(p, "[[3,1],4]")).toThrow("sorted");
  expect(parseBreakInput(p, "[[4],8]")).toEqual([[4], 8]);
  expect(() => parseBreakInput(p, "{}")).toThrow("array");
  expect(() => parseBreakInput(puzzles[4], '["abc"]')).toThrow("parentheses");
  expect(() => parseBreakInput(puzzles[7], "[[[4,1]]]")).toThrow("intervals");
});
