import { z } from "zod";
import { TEST_CATEGORY_IDS, categoryEmoji } from "./categories";
export const utcDate = (date = new Date()) => date.toISOString().slice(0, 10);
const DAY = 86400000;
export function dayNumber(date: string): number {
  const value = Date.parse(`${date}T00:00:00Z`);
  if (
    !Number.isFinite(value) ||
    new Date(value).toISOString().slice(0, 10) !== date
  )
    throw new Error("Invalid UTC date");
  return Math.floor(value / DAY);
}
export function dailyIndex(date: string, count: number): number {
  if (!Number.isInteger(count) || count < 1)
    throw new Error("Puzzle list is empty");
  return ((dayNumber(date) % count) + count) % count;
}
export const challengeNumber = (date: string) => dayNumber(date) + 1;
export const score = (failedAttempts: number, usedHint: boolean) =>
  Math.max(10, 100 - 10 * Math.max(0, failedAttempts) - (usedHint ? 20 : 0));
const streakSchema = z.object({
  current: z.number().int().nonnegative(),
  best: z.number().int().nonnegative(),
  lastCompleted: z.string().nullable(),
});
export type Streak = z.infer<typeof streakSchema>;
export function completeDay(streak: Streak, date: string): Streak {
  if (streak.lastCompleted && date <= streak.lastCompleted) return streak;
  const current =
    streak.lastCompleted &&
    dayNumber(date) - dayNumber(streak.lastCompleted) === 1
      ? streak.current + 1
      : 1;
  return { current, best: Math.max(current, streak.best), lastCompleted: date };
}
export function activeStreak(streak: Streak, date: string): number {
  return streak.lastCompleted &&
    dayNumber(date) - dayNumber(streak.lastCompleted) <= 1
    ? streak.current
    : 0;
}
export const attemptRecordSchema = z.object({
  attempt: z.number().int().positive(),
  passed: z.array(z.boolean()).min(1),
  categories: z
    .array(
      z.object({
        category: z.enum(TEST_CATEGORY_IDS),
        status: z.enum(["pass", "partial", "fail", "timeout"]),
        passed: z.number().int().nonnegative(),
        total: z.number().int().positive(),
      }),
    )
    .length(5)
    .optional(),
});
export type AttemptRecord = z.infer<typeof attemptRecordSchema>;
export const sessionSchema = z.object({
  attempts: z.number().int().nonnegative(),
  hint: z.boolean(),
  hintTier: z.number().int().min(0).max(3).optional(),
  solved: z.boolean(),
  code: z.string(),
  input: z.string(),
  earnedScore: z.number().optional(),
  suiteVersion: z.number().int().positive().default(1),
  failedAttempts: z.number().int().nonnegative().optional(),
  history: z.array(attemptRecordSchema).default([]),
});
export type Session = z.infer<typeof sessionSchema>;
export function sessionIsSolved(
  session: Session | undefined,
  puzzle: { mode: "repair" | "break"; testSuiteVersion: number },
): boolean {
  return (
    !!session?.solved &&
    (puzzle.mode === "break" ||
      session.suiteVersion === puzzle.testSuiteVersion)
  );
}
export const progressSchema = z.object({
  version: z.literal(1),
  streak: streakSchema,
  bestScores: z.record(z.string(), z.number().min(10).max(100)),
  sessions: z.record(z.string(), sessionSchema),
});
export type Progress = z.infer<typeof progressSchema>;
export const emptyProgress = (): Progress => ({
  version: 1,
  streak: { current: 0, best: 0, lastCompleted: null },
  bestScores: {},
  sessions: {},
});
export const STORAGE_KEY = "code-repair-arena:v1";
export function loadProgress(): Progress {
  try {
    const result = progressSchema.safeParse(
      JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"),
    );
    return result.success ? result.data : emptyProgress();
  } catch {
    return emptyProgress();
  }
}
export function saveProgress(progress: Progress): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
export function shareResult(
  date: string | null,
  title: string,
  attempts: number,
  history: AttemptRecord[] = [],
): string {
  const headline = `Code Repair Arena ${date ? `#${challengeNumber(date)}` : `· ${title}`} ✅ ${attempts} ${attempts === 1 ? "attempt" : "attempts"}`;
  const categoryRows = history.filter((row) => row.categories);
  const rows = categoryRows.length ? categoryRows : history;
  const grid = rows
    .map((row) =>
      row.categories
        ? row.categories.map((c) => categoryEmoji(c.status)).join("")
        : row.passed.map((passed) => (passed ? "🟩" : "🟥")).join(""),
    )
    .join("\n");
  const omitted =
    categoryRows.length && rows.length !== history.length
      ? "\nCategory rows (earlier per-test rows omitted)"
      : "";
  return grid ? `${headline}${omitted}\n${grid}` : headline;
}
