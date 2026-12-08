import { TEST_CATEGORY_IDS } from "./categories";
import { describe, it, expect } from "vitest";
import {
  dailyIndex,
  utcDate,
  completeDay,
  activeStreak,
  score,
  emptyProgress,
  shareResult,
  sessionSchema,
  sessionIsSolved,
} from "./progress";
describe("daily puzzle", () => {
  it("is deterministic, rotates, and wraps", () => {
    expect(dailyIndex("2026-11-15", 8)).toBe(dailyIndex("2026-11-15", 8));
    expect(dailyIndex("2026-11-23", 8)).toBe(dailyIndex("2026-11-15", 8));
    expect(dailyIndex("2026-11-16", 8)).toBe(
      (dailyIndex("2026-11-15", 8) + 1) % 8,
    );
    expect(() => dailyIndex("bad", 8)).toThrow();
  });
  it("uses UTC at timezone and daylight-saving boundaries", () => {
    expect(utcDate(new Date("2026-11-15T23:30:00-05:00"))).toBe("2026-11-16");
    expect(utcDate(new Date("2026-11-16T00:30:00+14:00"))).toBe("2026-11-15");
    expect(utcDate(new Date("2026-03-08T01:59:00-05:00"))).toBe(
      utcDate(new Date("2026-03-08T03:01:00-04:00")),
    );
  });
});
describe("streak", () => {
  it("starts, increments once per date, preserves best and resets after a missed day", () => {
    let s = completeDay(emptyProgress().streak, "2026-11-01");
    expect(s.current).toBe(1);
    s = completeDay(s, "2026-11-02");
    expect(s.current).toBe(2);
    expect(completeDay(s, "2026-11-02")).toEqual(s);
    expect(activeStreak(s, "2026-11-04")).toBe(0);
    s = completeDay(s, "2026-11-04");
    expect(s).toEqual({ current: 1, best: 2, lastCompleted: "2026-11-04" });
  });
  it("handles month/year boundaries and ignores older completions", () => {
    let s = completeDay(emptyProgress().streak, "2026-12-31");
    s = completeDay(s, "2027-01-01");
    expect(s.current).toBe(2);
    expect(completeDay(s, "2026-12-30")).toEqual(s);
  });
});
it("scores failed attempts and hint once with a floor", () => {
  expect(score(0, false)).toBe(100);
  expect(score(2, true)).toBe(60);
  expect(score(30, true)).toBe(10);
  expect(shareResult("2026-11-15", "Puzzle", 2)).toMatch(/✅ 2 attempts/);
});

describe("attempt history", () => {
  it("adds a spoiler-free grid to the share string in attempt order", () => {
    expect(
      shareResult(null, "Signal window", 2, [
        { attempt: 1, passed: [true, false, false, true] },
        { attempt: 2, passed: [true, true, true, true] },
      ]),
    ).toBe(
      "Code Repair Arena · Signal window ✅ 2 attempts\n🟩🟥🟥🟩\n🟩🟩🟩🟩",
    );
  });
  it("shares a single outcome square per Break It input", () => {
    expect(
      shareResult("2026-11-15", "Cargo pair", 2, [
        { attempt: 1, passed: [false] },
        { attempt: 2, passed: [true] },
      ])
        .split("\n")
        .slice(1),
    ).toEqual(["🟥", "🟩"]);
  });
});

it("preserves old sessions and round-trips new run histories", () => {
  const legacy = {
    attempts: 3,
    hint: true,
    solved: false,
    code: "def solve(): pass",
    input: "[]",
  };
  expect(sessionSchema.parse(legacy)).toEqual({
    ...legacy,
    history: [],
    suiteVersion: 1,
  });
  const updated = {
    ...legacy,
    history: [{ attempt: 4, passed: [true, false] }],
  };
  expect(sessionSchema.parse(JSON.parse(JSON.stringify(updated)))).toEqual({
    ...updated,
    suiteVersion: 1,
  });
  expect(
    sessionSchema.safeParse({
      ...updated,
      history: [{ attempt: 4, passed: ["yes"] }],
    }).success,
  ).toBe(false);
});

it("shares exactly five category squares and labels omitted legacy rows", () => {
  const categories = TEST_CATEGORY_IDS.map((category, i) => ({
    category,
    status: (i === 2 ? "fail" : i === 4 ? "timeout" : "pass") as
      | "pass"
      | "fail"
      | "timeout",
    passed: i === 2 || i === 4 ? 0 : 2,
    total: 2,
  }));
  const history = [
    { attempt: 1, passed: [false, true] },
    { attempt: 2, passed: [true, false], categories },
  ];
  const shared = shareResult(null, "Puzzle", 2, history);
  expect(shared).toContain("Category rows (earlier per-test rows omitted)");
  expect(shared.split("\n").at(-1)).toBe("🟩🟩🟥🟩🟨");
  expect(
    sessionSchema.parse({
      attempts: 2,
      hint: false,
      solved: false,
      code: "",
      input: "",
      history,
    }).history,
  ).toEqual(history);
});

it("rechecks older repair completions and preserves Break It completions", () => {
  const old = sessionSchema.parse({
    attempts: 3,
    hint: false,
    solved: true,
    code: "",
    input: "",
  });
  expect(sessionIsSolved(old, { mode: "repair", testSuiteVersion: 2 })).toBe(
    false,
  );
  expect(sessionIsSolved(old, { mode: "break", testSuiteVersion: 2 })).toBe(
    true,
  );
  expect(
    sessionIsSolved(
      { ...old, suiteVersion: 2 },
      { mode: "repair", testSuiteVersion: 2 },
    ),
  ).toBe(true);
});
