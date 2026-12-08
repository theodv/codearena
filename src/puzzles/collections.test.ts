import { it, expect } from "vitest";
import { catalog } from "../catalog";
import { arcadePuzzles, collectionPuzzles, puzzles } from "./index";
import { puzzleSchema } from "./schema";
import { repairPass } from "../game/judge";
import { summarizeCategories } from "../game/categories";
it("makes every catalog problem playable exactly once with the official title and link", () => {
  expect(arcadePuzzles).toHaveLength(8);
  expect(collectionPuzzles).toHaveLength(110);
  expect(puzzles).toHaveLength(118);
  expect(new Set(puzzles.map((p) => p.id)).size).toBe(118);
  for (const source of catalog.problems) {
    const puzzle = collectionPuzzles.find(
      (p) => p.sourceProblem?.id === source.id,
    )!;
    expect(puzzle).toBeDefined();
    expect(puzzle.title).toBe(source.title);
    expect(puzzle.sourceProblem?.url).toBe(source.problemUrl);
    expect(puzzle.sourceProblem?.collections).toEqual(source.collections);
    expect(puzzle.mode).toBe("repair");
    expect(puzzle.tests).toHaveLength(10);
    expect(puzzle.hints).toHaveLength(3);
    expect(puzzle.buggyCode).not.toBe(puzzle.referenceCode);
  }
});
it("applies each puzzle's comparison rules to both the results and category squares", () => {
  for (const puzzle of puzzles) {
    for (const test of puzzle.tests)
      expect(
        repairPass(
          { ok: true, output: test.expected },
          test.expected,
          puzzle.comparison,
          test.args,
        ),
        puzzle.id,
      ).toBe(true);
    expect(
      summarizeCategories(
        puzzle.tests,
        puzzle.tests.map((t) => ({ ok: true, output: t.expected })),
        puzzle.comparison,
      ).every((c) => c.status === "pass"),
      puzzle.id,
    ).toBe(true);
  }
  const p = collectionPuzzles.find((p) => p.id === "study-two-sum")!;
  const reversed = p.tests.map((t) => ({
    ok: true,
    output: [...(t.expected as number[])].reverse(),
  }));
  expect(
    summarizeCategories(p.tests, reversed, p.comparison).every(
      (c) => c.status === "pass",
    ),
  ).toBe(true);
});
it("rejects unknown comparison modes and invalid source links", () => {
  expect(
    puzzleSchema.safeParse({ ...puzzles[0], comparison: "always-pass" })
      .success,
  ).toBe(false);
  expect(
    puzzleSchema.safeParse({
      ...collectionPuzzles[0],
      sourceProblem: {
        ...collectionPuzzles[0].sourceProblem,
        url: "not-a-url",
      },
    }).success,
  ).toBe(false);
});
