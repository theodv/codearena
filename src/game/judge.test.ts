import { it, expect } from "vitest";
import { repairPass, breakPass, equal } from "./judge";
it("compares nested JSON structurally and checks successful execution", () => {
  expect(equal({ a: 1, b: [2] }, { b: [2], a: 1 })).toBe(true);
  expect(repairPass({ ok: false }, null)).toBe(false);
  expect(repairPass({ ok: true, output: [1, 2] }, [1, 2])).toBe(true);
});
it("requires a valid reference before accepting a break", () => {
  expect(
    breakPass({ ok: false, timedOut: true }, { ok: true, output: 1 }),
  ).toBe(true);
  expect(breakPass({ ok: false }, { ok: false })).toBe(false);
  expect(breakPass({ ok: true, output: 1 }, { ok: true, output: 1 })).toBe(
    false,
  );
});
it("accepts reordered collections while preserving multiplicity and ordered paths", () => {
  const ok = (output: unknown) => ({ ok: true, output });
  expect(repairPass(ok([1, 0]), [0, 1], "unordered")).toBe(true);
  expect(repairPass(ok([[2, 1], []]), [[], [1, 2]], "unordered-nested")).toBe(
    true,
  );
  expect(repairPass(ok([[1, 1]]), [[1, 2]], "unordered-nested")).toBe(false);
  expect(repairPass(ok([[2, 1]]), [[1, 2]], "unordered")).toBe(false);
  expect(repairPass(ok([1, 1]), [1, 2], "unordered")).toBe(false);
  expect(repairPass(ok({}), [], "unordered")).toBe(false);
});
it("compares graph neighbor order but preserves vertex identity", () => {
  expect(
    repairPass(
      { ok: true, output: [[3, 2], [1], [1]] },
      [[2, 3], [1], [1]],
      "adjacency",
    ),
  ).toBe(true);
  expect(
    repairPass(
      { ok: true, output: [[1], [2, 3], [1]] },
      [[2, 3], [1], [1]],
      "adjacency",
    ),
  ).toBe(false);
});
it("accepts any longest palindrome but requires membership, symmetry, and optimal length", () => {
  const check = (output: unknown) =>
    repairPass({ ok: true, output }, "bab", "palindromic-substring", ["babad"]);
  expect(check("aba")).toBe(true);
  expect(check("bab")).toBe(true);
  for (const invalid of ["bad", "dad", "a", null])
    expect(check(invalid)).toBe(false);
});
it("accepts alternate alien alphabets only when all ordering constraints hold", () => {
  const check = (output: unknown) =>
    repairPass({ ok: true, output }, "abzc", "topological-order", [
      ["za", "zb", "ca", "cb"],
    ]);
  expect(check("zacb")).toBe(true);
  expect(check("azbc")).toBe(true);
  for (const invalid of ["zabcx", "zaab", "zbac", "abcz", null])
    expect(check(invalid)).toBe(false);
  expect(
    repairPass({ ok: true, output: "" }, "", "topological-order", [
      ["abc", "ab"],
    ]),
  ).toBe(true);
  expect(
    repairPass({ ok: true, output: "abc" }, "", "topological-order", [
      ["abc", "ab"],
    ]),
  ).toBe(false);
});
