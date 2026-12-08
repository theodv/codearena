import { it, expect } from "vitest";
import { catalog, filterStudyProblems } from "./index";
it("has exactly 75 members in each official list, deduplicated to 110 unique problems", () => {
  expect(catalog.problems).toHaveLength(110);
  expect(filterStudyProblems({ collection: "grind75" })).toHaveLength(75);
  expect(filterStudyProblems({ collection: "blind75" })).toHaveLength(75);
  expect(
    catalog.problems.filter((p) => p.collections.length === 2),
  ).toHaveLength(40);
  expect(new Set(catalog.problems.map((p) => p.problemUrl)).size).toBe(110);
});
it("keeps official names and links while searching across titles, summaries, and patterns", () => {
  const twoSum = filterStudyProblems({ query: "two sum" }).find(
    (p) => p.id === "two-sum",
  )!;
  expect(twoSum.title).toBe("Two Sum");
  expect(twoSum.problemUrl).toBe("https://leetcode.com/problems/two-sum/");
  expect(twoSum.collections).toEqual(["grind75", "blind75"]);
  expect(
    filterStudyProblems({ collection: "blind75", query: "  ANAGRAM  " }).every(
      (p) => p.title.toLowerCase().includes("anagram"),
    ),
  ).toBe(true);
  expect(
    filterStudyProblems({
      collection: "grind75",
      pattern: "Binary Search",
    }).every((p) => p.pattern === "Binary Search"),
  ).toBe(true);
  expect(filterStudyProblems({ query: "no-such-problem-123" })).toEqual([]);
});
it("preserves source ordering and complete original summaries", () => {
  expect(filterStudyProblems({ collection: "grind75" })[0].title).toBe(
    "Two Sum",
  );
  expect(filterStudyProblems({ collection: "blind75" })[0].title).toBe(
    "Contains Duplicate",
  );
  expect(
    catalog.problems.every(
      (p) => p.summary.length > 20 && p.collections.length > 0,
    ),
  ).toBe(true);
});
