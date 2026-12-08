import { useMemo, type CSSProperties } from "react";
import { repairDistance } from "../game/repairDistance";
export function RepairMeter({
  code,
  reference,
  solved,
}: {
  code: string;
  reference: string;
  solved: boolean;
}) {
  const distance = useMemo(
    () => repairDistance(code, reference),
    [code, reference],
  );
  const moves = solved ? 0 : distance;
  return (
    <aside
      className={"repair-meter " + (solved ? "meter-passed" : "")}
      aria-label="Repair distance estimate"
    >
      <div className="meter-label">{solved ? "PASSED" : "EST. MOVES"}</div>
      <strong className="meter-value" aria-live="polite">
        {solved ? "✓" : `M${moves}`}
      </strong>
      <div
        className="meter-track"
        role="img"
        aria-label={
          solved
            ? "Tests passed"
            : `Estimated ${moves} line edits to one known passing solution`
        }
      >
        <div
          className="meter-fill"
          style={
            {
              height: `${solved ? 100 : 100 / (moves + 1)}%`,
              "--repair-fill": `${solved ? 100 : 100 / (moves + 1)}%`,
            } as CSSProperties
          }
        />
        <span className="meter-tick tick-one" />
        <span className="meter-tick tick-two" />
        <span className="meter-tick tick-three" />
      </div>
      <p>
        {solved
          ? "All tests pass"
          : moves === 0
            ? "Auto-checking…"
            : "No edit limit"}
      </p>
      <details className="meter-help">
        <summary aria-label="How the move estimate works">
          <span className="meter-help-full">How it works</span>
          <span className="meter-help-mobile" aria-hidden="true">
            ?
          </span>
        </summary>
        <p>
          One move inserts, deletes, or replaces one nonblank line. This is the
          distance to one known passing solution. Other valid fixes may pass
          sooner. Tests decide the result; you can change as much code as you
          like.
        </p>
      </details>
    </aside>
  );
}
