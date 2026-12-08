// A move is one inserted, deleted, or replaced nonblank source line.
// This estimates distance to ONE passing solution, not every possible valid fix.
export function repairDistance(code: string, reference: string): number {
  const lines = (source: string) =>
    source
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim() && !line.trimStart().startsWith("#"));
  const current = lines(code),
    target = lines(reference);
  let previous = Array.from({ length: target.length + 1 }, (_, i) => i);
  for (let i = 1; i <= current.length; i++) {
    const row = [i];
    for (let j = 1; j <= target.length; j++) {
      row[j] = Math.min(
        previous[j] + 1,
        row[j - 1] + 1,
        previous[j - 1] + (current[i - 1] === target[j - 1] ? 0 : 1),
      );
    }
    previous = row;
  }
  return previous[target.length];
}
