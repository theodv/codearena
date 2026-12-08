import { beforeEach, afterEach, it, expect, vi } from "vitest";
import {
  emptyProgress,
  STORAGE_KEY,
  loadProgress,
  saveProgress,
} from "./progress";
import {
  RESET_BACKUP_KEY,
  loadResetBackup,
  resetProgressWithBackup,
  restoreResetBackup,
} from "./resetProgress";
let data: Map<string, string>;
beforeEach(() => {
  data = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  });
});
afterEach(() => vi.unstubAllGlobals());
function played() {
  return {
    ...emptyProgress(),
    streak: { current: 3, best: 5, lastCompleted: "2026-12-08" },
    bestScores: { "signal-window": 90 },
    sessions: {
      "practice:signal-window": {
        attempts: 2,
        failedAttempts: 1,
        hint: true,
        hintTier: 2,
        solved: true,
        code: "def solve(x): return x",
        input: "[]",
        suiteVersion: 2,
        history: [{ attempt: 1, passed: [false] }],
      },
    },
  };
}
it("clears every progress field and restores the exact snapshot, including drafts and hints", () => {
  const before = played();
  saveProgress(before);
  expect(resetProgressWithBackup(before)).toBe(true);
  expect(loadProgress()).toEqual(emptyProgress());
  expect(loadResetBackup()).toEqual(before);
  expect(restoreResetBackup()).toEqual(before);
  expect(loadProgress()).toEqual(before);
  expect(data.has(RESET_BACKUP_KEY)).toBe(false);
});
it("keeps progress untouched if the backup cannot be saved", () => {
  const before = played();
  saveProgress(before);
  localStorage.setItem = () => {
    throw Error("quota");
  };
  expect(resetProgressWithBackup(before)).toBe(false);
  expect(loadProgress()).toEqual(before);
});
it("retains a backup and the old state if writing the reset fails", () => {
  const before = played();
  saveProgress(before);
  localStorage.setItem = (key, value) => {
    if (key === STORAGE_KEY) throw Error("blocked");
    data.set(key, value);
  };
  expect(resetProgressWithBackup(before)).toBe(false);
  expect(loadProgress()).toEqual(before);
  expect(loadResetBackup()).toEqual(before);
});
it("retains the recovery copy when restore fails, and rejects corrupted snapshots", () => {
  resetProgressWithBackup(played());
  localStorage.setItem = () => {
    throw Error("blocked");
  };
  expect(restoreResetBackup()).toBeNull();
  expect(loadResetBackup()).toEqual(played());
  data.set(RESET_BACKUP_KEY, '{"broken":true}');
  expect(loadResetBackup()).toBeNull();
  data.set(RESET_BACKUP_KEY, "bad json");
  expect(loadResetBackup()).toBeNull();
});
