import {
  emptyProgress,
  saveProgress,
  progressSchema,
  type Progress,
} from "./progress";
export const RESET_BACKUP_KEY = "code-repair-arena:reset-backup";
export function loadResetBackup(): Progress | null {
  try {
    const parsed = progressSchema.safeParse(
      JSON.parse(localStorage.getItem(RESET_BACKUP_KEY) || "null"),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
// Save the undo snapshot before replacing any progress. A failed backup leaves it intact.
export function resetProgressWithBackup(progress: Progress): boolean {
  try {
    localStorage.setItem(RESET_BACKUP_KEY, JSON.stringify(progress));
  } catch {
    return false;
  }
  return saveProgress(emptyProgress());
}
export function restoreResetBackup(): Progress | null {
  const backup = loadResetBackup();
  if (!backup || !saveProgress(backup)) return null;
  try {
    localStorage.removeItem(RESET_BACKUP_KEY);
  } catch {
    /* Retain a recoverable copy if removal is blocked. */
  }
  return backup;
}
