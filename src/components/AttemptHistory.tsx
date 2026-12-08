import type { AttemptRecord } from "../game/progress";
import {
  CATEGORY_LABELS,
  CATEGORY_SHORT_LABELS,
  TEST_CATEGORY_IDS,
} from "../game/categories";
const statusText = {
  pass: "all tests pass",
  partial: "some tests fail",
  fail: "no tests pass",
  timeout: "time limit exceeded",
};
export function AttemptHistory({
  history,
  mode,
  attempts,
}: {
  history: AttemptRecord[];
  mode: "repair" | "break";
  attempts: number;
}) {
  const latest = history.at(-1),
    summary = latest?.categories;
  const passedCategories =
    summary?.filter((c) => c.status === "pass").length ?? 0;
  const timedOut = summary?.some((c) => c.status === "timeout");
  const legacy = mode === "repair" && history.some((row) => !row.categories);
  return (
    <section className="attempt-history" aria-label="Run history">
      <div className="history-heading">
        <span className="eyebrow">RUN HISTORY</span>
        <span>No attempt limit</span>
      </div>
      {mode === "repair" && (
        <>
          <div className="category-labels" aria-hidden="true">
            {TEST_CATEGORY_IDS.map((id) => (
              <span key={id} title={CATEGORY_LABELS[id]}>
                {CATEGORY_SHORT_LABELS[id]}
              </span>
            ))}
          </div>
          <p className="category-order">
            Basic · Empty/minimal · Boundary · Duplicates/negatives ·
            Performance
          </p>
        </>
      )}
      {history.length ? (
        <>
          <ol className="history-rows" tabIndex={0} aria-label="Previous runs">
            {history.map((row) => (
              <li key={row.attempt} className="history-row">
                <span
                  className="history-number"
                  aria-label={`Attempt ${row.attempt}`}
                >
                  {row.attempt.toString().padStart(2, "0")}
                </span>
                <div className="history-tiles">
                  {row.categories
                    ? row.categories.map((category) => {
                        const label = `${CATEGORY_LABELS[category.category]}: ${statusText[category.status]} (${category.passed}/${category.total} passed)`;
                        return (
                          <span
                            key={category.category}
                            className={`history-tile tile-${category.status}`}
                            role="img"
                            aria-label={label}
                            title={label}
                          >
                            <span aria-hidden="true">
                              {category.status === "pass"
                                ? "✓"
                                : category.status === "fail"
                                  ? "×"
                                  : category.status === "timeout"
                                    ? "!"
                                    : "~"}
                            </span>
                          </span>
                        );
                      })
                    : row.passed.map((passed, i) => (
                        <span
                          key={i}
                          className={`history-tile ${passed ? "tile-pass" : "tile-fail"}`}
                          role="img"
                          aria-label={
                            mode === "repair"
                              ? `Legacy case ${i + 1}: ${passed ? "passed" : "failed"}`
                              : passed
                                ? "Input exposed the bug"
                                : "Input did not expose the bug"
                          }
                        >
                          <span aria-hidden="true">{passed ? "✓" : "×"}</span>
                        </span>
                      ))}
                </div>
                <span className="history-score">
                  {row.categories
                    ? `${row.categories.filter((c) => c.status === "pass").length}/5 groups`
                    : mode === "repair"
                      ? "Legacy tests"
                      : row.passed[0]
                        ? "Bug exposed"
                        : "No difference"}
                </span>
              </li>
            ))}
          </ol>
          <p className="history-feedback" role="status">
            {summary
              ? passedCategories === 5
                ? "All five categories pass. Repair complete."
                : `${passedCategories} of 5 categories pass.${timedOut ? " At least one case hit the time limit." : " Check the remaining categories below."}`
              : mode === "repair"
                ? "Earlier rows show individual tests, before category feedback was added."
                : latest!.passed[0]
                  ? "Counterexample found. This input breaks the solution."
                  : "Both solutions agree. Try another input."}
          </p>
        </>
      ) : (
        <p className="history-empty">
          {attempts
            ? "Earlier runs predate this log. New runs will appear here."
            : mode === "repair"
              ? "Each run checks five categories. Every test must pass to solve the puzzle."
              : "Each input leaves a square: green when it exposes the bug."}
        </p>
      )}
      <div className="history-key">
        <span>
          <i className="key-pass" />{" "}
          {mode === "repair" ? "All pass" : "Bug exposed"}
        </span>
        {mode === "repair" && (
          <span>
            <i className="key-partial" /> Mixed / timeout
          </span>
        )}
        <span>
          <i className="key-fail" />{" "}
          {mode === "repair" ? "None pass" : "No difference"}
        </span>
        <span>Saved here</span>
      </div>
      {mode === "repair" && (
        <details className="category-guide">
          <summary>What the squares mean</summary>
          <p>
            Each square covers multiple tests. Green means all passed; red means
            none passed. Yellow means mixed results (~), or a timeout (!). The
            Performance slot uses larger inputs with a 2-second limit per case;
            it is not a complexity proof. Hover a square for its counts and
            status.
          </p>
          <p>
            Tests respect the puzzle’s input rules: minimal may mean a single
            element, and odd values may mean repeated edges or nested brackets.
          </p>
          {legacy && (
            <p>
              Older per-test rows are marked Legacy tests. When sharing new
              category results, older rows are omitted rather than inventing
              category coverage.
            </p>
          )}
        </details>
      )}
    </section>
  );
}
