import { useEffect, useRef, useState } from "react";
import type { Puzzle } from "../puzzles/schema";
import { PyodideRunner } from "../runner/PyodideRunner";
import type { CaseResult, RunnerStatus } from "../runner/types";
import { parseBreakInput } from "../game/breakInput";
import { repairPass, breakPass } from "../game/judge";
import {
  score,
  shareResult,
  sessionIsSolved,
  type Session,
  type AttemptRecord,
} from "../game/progress";
import { AttemptHistory } from "./AttemptHistory";
import { PatternGlyph, GameIcon } from "./ArcadeArt";
import { TestValue } from "./TestValue";
import { Editor } from "./Editor";
import { RepairMeter } from "./RepairMeter";
import { SolveCelebration } from "./SolveCelebration";
import {
  summarizeCategories,
  CATEGORY_LABELS,
  type TestCategory,
} from "../game/categories";
import { HintPanel } from "./HintPanel";
import { advanceHint } from "../game/hints";
import { repairDistance } from "../game/repairDistance";
type DisplayResult = {
  args: unknown[];
  expected: unknown;
  actual: CaseResult;
  passed: boolean;
  category?: TestCategory;
};
export function PuzzlePage({
  puzzle,
  daily,
  date,
  session,
  onSession,
  onBack,
  backLabel = "Back to arena",
  onSolved,
  onNext,
}: {
  puzzle: Puzzle;
  daily: boolean;
  date: string;
  session?: Session;
  onSession: (session: Session) => void;
  onBack: () => void;
  backLabel?: string;
  onSolved: (attempts: number, hint: boolean, failedAttempts: number) => void;
  onNext: () => void;
}) {
  const [code, setCode] = useState(session?.code ?? puzzle.buggyCode),
    [results, setResults] = useState<DisplayResult[]>([]),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState<RunnerStatus>("idle"),
    [hint, setHint] = useState(session?.hint ?? false),
    [attempts, setAttempts] = useState(session?.attempts ?? 0),
    [solved, setSolved] = useState(sessionIsSolved(session, puzzle)),
    [error, setError] = useState("");
  const initialInput =
    puzzle.id === "cargo-pair"
      ? "[[1, 3, 6], 7]"
      : puzzle.id === "bracket-radio"
        ? '["()()"]'
        : "[[[1, 3], [4, 6]]]";
  const [input, setInput] = useState(session?.input ?? initialInput);
  const [failedAttempts, setFailedAttempts] = useState(
    session?.failedAttempts ??
      Math.max(0, (session?.attempts ?? 0) - (session?.solved ? 1 : 0)),
  );
  const needsRecheck = useRef(
    !!session?.solved && !sessionIsSolved(session, puzzle),
  );
  const [history, setHistory] = useState<AttemptRecord[]>(
    session?.history ?? [],
  );
  const [hintTier, setHintTier] = useState(
    session?.hintTier ?? (session?.hint ? 1 : 0),
  );
  const [hintVisible, setHintVisible] = useState(
    (session?.hintTier ?? (session?.hint ? 1 : 0)) > 0,
  );
  const [copied, setCopied] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const running = useRef(false);
  const lastAutoCode = useRef<string | null>(null);
  const resultText = shareResult(
    daily ? date : null,
    puzzle.title,
    attempts,
    history,
  );
  useEffect(() => {
    onSession({
      code,
      input,
      attempts,
      hint,
      solved,
      earnedScore: solved ? score(failedAttempts, hint) : undefined,
      history,
      suiteVersion: puzzle.testSuiteVersion,
      failedAttempts,
      hintTier,
    });
  }, [
    code,
    input,
    attempts,
    hint,
    solved,
    history,
    failedAttempts,
    puzzle.testSuiteVersion,
    hintTier,
  ]);
  const runner = useRef<PyodideRunner | null>(null);
  useEffect(() => {
    runner.current = new PyodideRunner(setStatus);
    return () => runner.current?.dispose();
  }, []);
  async function run() {
    if (running.current || solved) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      let display: DisplayResult[];
      if (puzzle.mode === "break") {
        const args = parseBreakInput(puzzle, input);
        const reference = (
          await runner.current!.run({
            code: puzzle.referenceCode,
            entrypoint: puzzle.entrypoint,
            cases: [args],
            timeoutMs: 2000,
          })
        ).results[0];
        if (!reference.ok)
          throw new Error(
            "The reference could not evaluate that input. Try a smaller valid input.",
          );
        const actual = (
          await runner.current!.run({
            code: puzzle.buggyCode,
            entrypoint: puzzle.entrypoint,
            cases: [args],
            timeoutMs: 2000,
          })
        ).results[0];
        display = [
          {
            args,
            expected: reference.output,
            actual,
            passed: breakPass(actual, reference),
          },
        ];
      } else {
        const result = await runner.current!.run({
          code,
          entrypoint: puzzle.entrypoint,
          cases: puzzle.tests.map((t) => t.args),
          timeoutMs: 2000,
        });
        display = result.results.map((actual, i) => ({
          args: puzzle.tests[i].args,
          expected: puzzle.tests[i].expected,
          actual,
          passed: repairPass(
            actual,
            puzzle.tests[i].expected,
            puzzle.comparison,
            puzzle.tests[i].args,
          ),
          category: puzzle.tests[i].category,
        }));
      }
      setResults(display);
      setHistory((previous) => [
        ...previous,
        {
          attempt: attempts + 1,
          passed: display.map((result) => result.passed),
          categories:
            puzzle.mode === "repair"
              ? summarizeCategories(
                  puzzle.tests,
                  display.map((result) => result.actual),
                  puzzle.comparison,
                )
              : undefined,
        },
      ]);
      setAttempts((a) => a + 1);
      if (display.every((r) => r.passed)) {
        setSolved(true);
        setCelebrate(true);
        onSolved(attempts + 1, hint, failedAttempts);
      } else {
        setFailedAttempts((count) => count + 1);
        const next = advanceHint(
          { tier: hintTier, manualUsed: hint },
          "incorrect-run",
        );
        setHintTier(next.tier);
        setHintVisible(true);
      }
    } catch (e) {
      setError(String(e));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  const latestRun = useRef(run);
  latestRun.current = run;
  useEffect(() => {
    if (
      puzzle.mode !== "repair" ||
      busy ||
      solved ||
      repairDistance(code, puzzle.referenceCode) !== 0 ||
      lastAutoCode.current === code
    )
      return;
    const timer = setTimeout(() => {
      lastAutoCode.current = code;
      void latestRun.current();
    }, 500);
    return () => clearTimeout(timer);
  }, [code, busy, solved, puzzle.mode, puzzle.referenceCode]);
  return (
    <main className="puzzle-layout">
      {celebrate && (
        <SolveCelebration
          title={puzzle.title}
          mode={puzzle.mode}
          points={score(failedAttempts, hint)}
          attempts={attempts}
          onNext={onNext}
          onDismiss={() => setCelebrate(false)}
        />
      )}
      <div className="puzzle-top">
        <button className="text-button" onClick={onBack}>
          ← {backLabel}
        </button>
        <span className="eyebrow">
          {daily ? "DAILY CHALLENGE" : "PRACTICE ARENA"} / {puzzle.pattern}
        </span>
      </div>
      <section className="brief">
        <div className="puzzle-level-banner">
          <PatternGlyph pattern={puzzle.pattern} />
          <div>
            <p className="eyebrow">
              {solved
                ? "POSITION SOLVED"
                : puzzle.mode === "break"
                  ? "FIND THE COUNTEREXAMPLE"
                  : "FIND THE WINNING MOVE"}
            </p>
            <div className="flex items-center gap-3">
              <span className="badge">
                {puzzle.mode === "repair" ? "REPAIR" : "BREAK IT"}
              </span>
              <span className="muted small">LEVEL {puzzle.difficulty} / 3</span>
            </div>
          </div>
        </div>
        <h1>{puzzle.title}</h1>
        <p>{puzzle.description}</p>
        {puzzle.sourceProblem && (
          <a
            className="source-problem-link"
            href={puzzle.sourceProblem.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {puzzle.sourceProblem.title} · Original statement
          </a>
        )}
        <div className="puzzle-example">
          <span className="eyebrow">EXAMPLE</span>
          <dl>
            <div>
              <dt>Input</dt>
              <dd>
                <code>
                  {puzzle.entrypoint}(
                  {puzzle.example.args
                    .map((arg) => JSON.stringify(arg))
                    .join(", ")}
                  )
                </code>
              </dd>
            </div>
            <div>
              <dt>Output</dt>
              <dd>
                <code>{JSON.stringify(puzzle.example.expected)}</code>
              </dd>
            </div>
          </dl>
          <p>{puzzle.example.explanation}</p>
        </div>
        <div className="brief-bottom">
          <span>
            <i className="status-dot" /> Python 3 · 2s per case
          </span>
          <span>
            {attempts} {attempts === 1 ? "attempt" : "attempts"}
          </span>
        </div>
      </section>
      {needsRecheck.current && !solved && (
        <p className="notice">
          The test suite has expanded. Check your saved solution against all
          five categories; your earlier scores and streak are preserved.
        </p>
      )}
      <section className="workspace">
        <div className="panel-head">
          <span>
            <span className="file-icon">PY /</span> solution.py
          </span>
          <span className="muted small">{puzzle.pattern}</span>
        </div>
        <div className="editor-with-meter">
          <Editor
            value={code}
            showTools={puzzle.mode === "repair" && !solved}
            onChange={setCode}
            readOnly={puzzle.mode === "break" || busy || solved}
          />
          {puzzle.mode === "repair" && (
            <RepairMeter
              code={code}
              reference={puzzle.referenceCode}
              solved={solved}
            />
          )}
        </div>
        {puzzle.mode === "break" && (
          <div className="break-input">
            <label htmlFor="counterexample">
              Your counterexample{" "}
              <span className="muted">· JSON arguments</span>
            </label>
            <textarea
              id="counterexample"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              disabled={busy || solved}
            />
            <p>
              Find a valid input where this solution disagrees with the
              reference.
            </p>
          </div>
        )}
        <div className="editor-actions">
          <div className="flex gap-4">
            <button
              className="text-button"
              disabled={busy || solved}
              onClick={() => {
                const next = advanceHint(
                  { tier: hintTier, manualUsed: hint },
                  "manual",
                );
                setHintTier(next.tier);
                setHint(next.manualUsed);
                setHintVisible(true);
              }}
            >
              {hintTier === 3
                ? "Review hints"
                : hintTier
                  ? "Next hint"
                  : "Hint"}{" "}
              {hintTier < 3 && !hint && <span className="muted">−20</span>}
            </button>
            <button
              className="text-button"
              disabled={busy || solved}
              onClick={() => {
                setCode(puzzle.buggyCode);
                setInput(initialInput);
                setResults([]);
              }}
            >
              Reset
            </button>
          </div>
          <button
            className="primary"
            disabled={busy || solved}
            onClick={run}
            aria-label={
              solved
                ? "Solved"
                : puzzle.mode === "repair"
                  ? "Run tests"
                  : "Test input"
            }
          >
            <GameIcon name={solved ? "trophy" : "play"} />
            {busy
              ? status === "loading"
                ? "Loading Python…"
                : "Running…"
              : solved
                ? "✓ Solved"
                : puzzle.mode === "repair"
                  ? "Run tests"
                  : "Test input"}
          </button>
        </div>
      </section>
      {hintVisible && hintTier > 0 && !solved && (
        <HintPanel
          key={attempts}
          hints={puzzle.hints}
          tier={hintTier}
          onDismiss={() => setHintVisible(false)}
        />
      )}
      <AttemptHistory
        history={history}
        mode={puzzle.mode}
        attempts={attempts}
      />
      <section className="results-panel">
        <div className="panel-head">
          <span>Test results</span>
          <span className="muted small">
            {solved && !results.length
              ? "Saved · "
              : `${results.filter((r) => r.passed).length} / `}
            {puzzle.mode === "repair" ? puzzle.tests.length : 1}{" "}
            {puzzle.mode === "repair" ? "PASSED" : "BROKEN"}
          </span>
        </div>
        {!results.length ? (
          <div className="empty-results">
            <span>⌁</span>
            <h3>{solved ? "Challenge complete." : "Your move."}</h3>
            <p>
              {solved
                ? "Your saved result is below."
                : puzzle.mode === "repair"
                  ? `Run your solution to check all ${puzzle.tests.length} test cases.`
                  : "Submit an input that exposes the bug."}
            </p>
            {!solved && puzzle.mode === "repair" && (
              <div className="initial-failure">
                Failing case · {JSON.stringify(puzzle.tests[0].args)}
                <br />
                Expected · {JSON.stringify(puzzle.tests[0].expected)}
              </div>
            )}
          </div>
        ) : (
          results.map((r, i) => (
            <div className="test-row" key={i}>
              <strong className={r.passed ? "green" : "red"}>
                {r.passed ? "✓" : "×"} Case {i + 1}{" "}
                {r.category && `· ${CATEGORY_LABELS[r.category]}`}
              </strong>
              <TestValue label="Input" value={r.args} />
              <TestValue label="Expected" value={r.expected} />
              {r.actual.ok ? (
                <TestValue label="Actual" value={r.actual.output} />
              ) : (
                <code>Actual: {r.actual.error}</code>
              )}
            </div>
          ))
        )}
      </section>
      {busy && status === "loading" && (
        <p className="notice">
          Downloading the Python runtime. The first run can take a moment.
        </p>
      )}
      {error && (
        <p role="alert" className="notice red">
          {error}
        </p>
      )}
      {solved && (
        <div className="solved notice">
          <strong>
            ✓ {puzzle.mode === "repair" ? "Bug repaired" : "Solution broken"}
          </strong>
          <p>{puzzle.bugExplanation}</p>
          <p>
            Solved in {attempts} {attempts === 1 ? "attempt" : "attempts"} ·{" "}
            <strong>{score(failedAttempts, hint)} points</strong>
          </p>
          <div className="share-box">
            <code>{resultText}</code>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(resultText);
                  setCopied(true);
                } catch {
                  setError("Select and copy the result text above.");
                }
              }}
            >
              {copied ? "Copied ✓" : "Copy result"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
