export type HintProgress = { tier: number; manualUsed: boolean };
export type HintTrigger = "incorrect-run" | "manual";
export function advanceHint(
  progress: HintProgress,
  trigger: HintTrigger,
): HintProgress {
  const tier = Math.min(3, Math.max(0, progress.tier) + 1);
  return {
    tier,
    // Reviewing an already-unlocked final hint never adds a charge.
    manualUsed:
      progress.manualUsed || (trigger === "manual" && progress.tier < 3),
  };
}
