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
