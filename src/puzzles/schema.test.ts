import { describe, it, expect } from "vitest";
import { arcadePuzzles as puzzles } from "./index";
import { puzzleSchema, puzzleListSchema } from "./schema";
describe("puzzle schema", () => {
  it("validates eight unique puzzles with 5 repair and 3 break", () => {
    expect(puzzles).toHaveLength(8);
    expect(puzzles.filter((p) => p.mode === "repair")).toHaveLength(5);
    expect(new Set(puzzles.map((p) => p.pattern)).size).toBe(8);
  });
  it("rejects malformed fields and duplicate ids", () => {
    expect(
      puzzleSchema.safeParse({ ...puzzles[0], difficulty: 4 }).success,
    ).toBe(false);
    expect(puzzleSchema.safeParse({ ...puzzles[0], tests: [] }).success).toBe(
      false,
    );
    expect(
      puzzleSchema.safeParse({ ...puzzles[0], entrypoint: "a()" }).success,
    ).toBe(false);
    expect(
      puzzleSchema.safeParse({
        ...puzzles[0],
        tests: puzzles[0].tests.filter((t) => t.category !== "performance"),
      }).success,
    ).toBe(false);
    expect(
      puzzleSchema.safeParse({
        ...puzzles[0],
        tests: [{ ...puzzles[0].tests[0], category: "unknown" }],
      }).success,
    ).toBe(false);
    expect(puzzleListSchema.safeParse([puzzles[0], puzzles[0]]).success).toBe(
      false,
    );
  });
});
