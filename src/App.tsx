import { useEffect, useState } from "react";
import { puzzles, arcadePuzzles } from "./puzzles";
import { StudyLibrary } from "./components/StudyLibrary";
import { useMobileViewport } from "./components/useMobileViewport";
import { ArenaMark, PatternGlyph, GameIcon } from "./components/ArcadeArt";
import { Editor } from "./components/Editor";
import { CATEGORY_LABELS, TEST_CATEGORY_IDS } from "./game/categories";
import { repairDistance } from "./game/repairDistance";
import {
  loadResetBackup,
  resetProgressWithBackup,
  restoreResetBackup,
} from "./game/resetProgress";
import { PuzzlePage } from "./components/PuzzlePage";
import {
  activeStreak,
  emptyProgress,
  challengeNumber,
  completeDay,
  dailyIndex,
  loadProgress,
  saveProgress,
  score,
  sessionIsSolved,
  utcDate,
  type Session,
} from "./game/progress";
export default function App() {
  useMobileViewport();
  const [section, setSection] = useState<"arena" | "library">(() =>
    window.location.hash === "#library" ? "library" : "arena",
  );
  useEffect(() => {
    const update = () => {
      setSection(window.location.hash === "#library" ? "library" : "arena");
      setSelected(null);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const showSection = (next: "arena" | "library") => {
    setSelected(null);
    setSection(next);
    window.history.replaceState(null, "", `#${next}`);
    window.scrollTo(0, 0);
  };
  const [progress, setProgress] = useState(loadProgress),
    [date, setDate] = useState(utcDate()),
    [selected, setSelected] = useState<{
      id: string;
      daily: boolean;
      date: string;
      origin: "arena" | "library";
    } | null>(null),
    [storageError, setStorageError] = useState(false),
    [resetBackup, setResetBackup] = useState(loadResetBackup),
    [resetNotice, setResetNotice] = useState("");
  useEffect(() => {
    setStorageError(!saveProgress(progress));
  }, [progress]);
  useEffect(() => {
    const timer = setInterval(() => setDate(utcDate()), 1000);
    return () => clearInterval(timer);
  }, []);
  const today = puzzles[dailyIndex(date, puzzles.length)],
    streak = activeStreak(progress.streak, date),
    solvedCount = Object.keys(progress.bestScores).length;
  const key = selected
    ? `${selected.daily ? `daily:${selected.date}` : "practice"}:${selected.id}`
    : "";
  const current = selected
    ? puzzles.find((p) => p.id === selected.id)
    : undefined;
  // Puzzle code is content, not user progress. Drop a session from an older
  // puzzle revision so a locally cached solution cannot keep an obsolete M-count.
  const savedSession = selected ? progress.sessions[key] : undefined;
  const currentSession =
    savedSession && current && savedSession.code === current.buggyCode
      ? savedSession
      : undefined;
  const open = (
    id: string,
    daily = false,
    origin: "arena" | "library" = "arena",
  ) => {
    setSection("arena");
    window.history.replaceState(null, "", "#arena");
    setSelected({ id, daily, date, origin });
    window.scrollTo(0, 0);
  };
  const updateSession = (session: Session) =>
    setProgress((p) => {
      if (JSON.stringify(p.sessions[key]) === JSON.stringify(session)) return p;
      return { ...p, sessions: { ...p.sessions, [key]: session } };
    });
  const dailyDone = sessionIsSolved(
    progress.sessions[`daily:${date}:${today.id}`]?.code === today.buggyCode
      ? progress.sessions[`daily:${date}:${today.id}`]
      : undefined,
    today,
  );
  return (
    <div
      className={`app-shell ${current && section === "arena" ? "in-puzzle" : ""}`}
    >
      <header className="site-header">
        <button
          className="brand"
          onClick={() => showSection("arena")}
          aria-label="Code Repair Arena home"
        >
          <span className="brand-mark" aria-hidden="true">
            <ArenaMark />
          </span>
          <span>
            CODE REPAIR<span className="brand-light">ARENA</span>
          </span>
        </button>
        <div className="header-right">
          <span className="local-indicator">
            <i className="status-dot" /> THE DAILY LOGIC ARCADE
          </span>
          <span className="header-streak">
            <GameIcon name="flame" /> <b>{streak}</b> day streak
          </span>
        </div>
      </header>
      <nav className="app-nav" aria-label="Main sections">
        <button
          onClick={() => showSection("arena")}
          aria-current={section === "arena" ? "page" : undefined}
        >
          <GameIcon name="play" /> Daily & practice
        </button>
        <button
          onClick={() => showSection("library")}
          aria-current={section === "library" ? "page" : undefined}
        >
          <GameIcon name="packs" /> Problem sets{" "}
          <span className="nav-count">110</span>
        </button>
      </nav>
      {storageError && (
        <p role="alert" className="notice">
          Browser storage is unavailable. Progress will last for this visit
          only.
        </p>
      )}
      <StudyLibrary
        hidden={section !== "library"}
        onPlay={(id) => open(id, false, "library")}
        bestScores={progress.bestScores}
      />
      {section === "library" ? null : current && selected ? (
        <PuzzlePage
          key={key}
          puzzle={current}
          daily={selected.daily}
          date={selected.date}
          session={currentSession}
          onSession={updateSession}
          onBack={() => showSection(selected.origin)}
          backLabel={
            selected.origin === "library" ? "Back to library" : "Back to arena"
          }
          onNext={() => {
            const index = puzzles.findIndex((p) => p.id === current.id);
            const remaining = [
              ...puzzles.slice(index + 1),
              ...puzzles.slice(0, index),
            ];
            const next =
              remaining.find(
                (p) =>
                  !sessionIsSolved(progress.sessions[`practice:${p.id}`], p),
              ) ?? remaining[0];
            if (next) open(next.id, false, selected.origin);
          }}
          onSolved={(_attempts, hint, failedAttempts) =>
            setProgress((p) => ({
              ...p,
              bestScores: {
                ...p.bestScores,
                [current.id]: Math.max(
                  p.bestScores[current.id] ?? 0,
                  score(failedAttempts, hint),
                ),
              },
              streak: selected.daily
                ? completeDay(p.streak, selected.date)
                : p.streak,
            }))
          }
        />
      ) : (
        <main className="home">
          <div className="hero-heading">
            <div>
              <p className="eyebrow">A DAILY EXERCISE IN CLEVER THINKING</p>
              <h1>
                One bug. <br />
                <span>Your move.</span>
              </h1>
            </div>
            <div className="hero-note">
              <span className="hero-note-line" />
              <p>
                Good code. One bad detail. <br />
                Find the move that makes it click.
              </p>
              <span className="hero-note-caption">
                NO MOVE LIMIT. JUST THE NEXT GOOD IDEA.
              </span>
            </div>
          </div>
          <div className="daily-grid">
            <section className="daily-card">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">THE DAILY PUZZLE</span>
                <span className="small muted">
                  #{challengeNumber(date)}{" "}
                  <span className="date-separator">/</span>{" "}
                  {new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })}{" "}
                  UTC
                </span>
              </div>
              <div className="daily-card-main">
                <div>
                  <div className="flex gap-2 items-center">
                    <span className="badge">
                      {today.mode === "repair" ? "REPAIR" : "BREAK IT"}
                    </span>
                    <span className="muted small">{today.pattern}</span>
                  </div>
                  <h2>{today.title}</h2>
                  <p>
                    {today.mode === "repair"
                      ? "Almost correct. Find the detail that changes everything."
                      : "A convincing solution. Can you find its counterexample?"}
                  </p>
                </div>
                <div className="daily-token" aria-hidden="true">
                  <PatternGlyph pattern={today.pattern} />
                  <span>
                    {dailyDone
                      ? "✓"
                      : today.mode === "repair"
                        ? `M${repairDistance(today.buggyCode, today.referenceCode)}`
                        : "B!"}
                  </span>
                </div>
              </div>
              {today.mode === "repair" && (
                <div
                  className="daily-objective"
                  aria-label="Objective: pass all five test categories"
                >
                  <span className="objective-label">THE WIN CONDITION</span>
                  <div>
                    {TEST_CATEGORY_IDS.map((id, i) => (
                      <span key={id} title={CATEGORY_LABELS[id]}>
                        <i aria-hidden="true">{["B", "M", "E", "O", "P"][i]}</i>
                        <small>
                          {["Basic", "Minimal", "Edge", "Odd", "Speed"][i]}
                        </small>
                      </span>
                    ))}
                  </div>
                  <span className="objective-note">
                    Five categories. Turn them all green.
                  </span>
                </div>
              )}
              <div className="daily-card-bottom">
                <span className="muted small">
                  ~2 min <span className="date-separator">·</span> Python{" "}
                  <span className="date-separator">·</span> Level{" "}
                  {today.difficulty}
                </span>
                <button
                  className="primary"
                  onClick={() => open(today.id, true)}
                >
                  <GameIcon name={dailyDone ? "trophy" : "play"} />{" "}
                  {dailyDone ? "View result" : "Play the daily"}
                </button>
              </div>
              <div
                className="daily-code-preview"
                aria-label="Today's code preview"
              >
                <div>
                  <span>POSITION PREVIEW</span>
                  <span>PYTHON</span>
                </div>
                <Editor
                  value={today.buggyCode.slice(
                    Math.max(
                      0,
                      today.buggyCode.indexOf(`def ${today.entrypoint}(`),
                    ),
                  )}
                  onChange={() => {}}
                  readOnly
                  showTools={false}
                />
                <span className="preview-caption">
                  {today.mode === "repair"
                    ? "Find the fix. Every test must pass."
                    : "Find an input that exposes the flaw."}
                </span>
              </div>
            </section>
            <section className="streak-card">
              <span className="eyebrow">
                <GameIcon name="flame" /> YOUR SCORECARD
              </span>
              <div className="streak-number">
                {streak.toString().padStart(2, "0")}
                <small>day streak</small>
              </div>
              <div className="streak-stats">
                <span>
                  Best streak{" "}
                  <strong>
                    {progress.streak.best}{" "}
                    {progress.streak.best === 1 ? "day" : "days"}
                  </strong>
                </span>
                <span>
                  Puzzles solved{" "}
                  <strong>
                    {solvedCount} / {puzzles.length}
                  </strong>
                </span>
              </div>
              <p>A little practice. A sharper instinct.</p>
            </section>
          </div>
          <section className="practice-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">QUICK PLAY</span>
                <h2>
                  Make your next move.<span className="count">8 originals</span>
                </h2>
              </div>
              <span className="muted small">
                Eight patterns. Plenty of “aha”.
              </span>
            </div>
            <div className="practice-grid">
              {arcadePuzzles.map((p, i) => (
                <button
                  className={`practice-card card-tone-${i % 4}`}
                  key={p.id}
                  onClick={() => open(p.id)}
                >
                  <div className="practice-card-top">
                    <PatternGlyph pattern={p.pattern} />
                    <span
                      className={
                        "mode-label " + (p.mode === "break" ? "mode-break" : "")
                      }
                    >
                      {p.mode === "repair" ? "REPAIR" : "BREAK IT"}
                    </span>
                  </div>
                  <span className="pattern-name">{p.pattern}</span>
                  <h3>
                    {p.title}
                    <GameIcon name="play" />
                  </h3>
                  <div className="practice-card-bottom">
                    <span className="difficulty">
                      <i />
                      <i className={p.difficulty >= 2 ? "lit" : ""} />
                      <i className={p.difficulty >= 3 ? "lit" : ""} />
                      <span>Level {p.difficulty}</span>
                    </span>
                    <span
                      className={progress.bestScores[p.id] ? "green" : "muted"}
                    >
                      {progress.bestScores[p.id]
                        ? `✓ ${progress.bestScores[p.id]} pts`
                        : "Python"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
          <section className="more-bugs">
            <div className="collection-emblem">
              <PatternGlyph pattern="binary search" />
            </div>
            <div>
              <p className="eyebrow">THE NEXT CHALLENGE</p>
              <h2>Build your pattern recognition.</h2>
              <p>
                110 playable puzzles. Grind 75. NeetCode’s Blind 75. Pick a set
                and settle in.
              </p>
            </div>
            <button className="primary" onClick={() => showSection("library")}>
              <GameIcon name="packs" /> Explore the sets
            </button>
          </section>
          <section className="how-it-works">
            <span className="eyebrow">THE RULES ARE SIMPLE</span>
            <div>
              <p>
                <b>01</b>
                <span>
                  <strong>Read the almost-right code</strong>Spot the detail
                  that doesn’t belong.
                </span>
              </p>
              <p>
                <b>02</b>
                <span>
                  <strong>Repair it. Or break it.</strong>Fix the bug or craft a
                  counterexample.
                </span>
              </p>
              <p>
                <b>03</b>
                <span>
                  <strong>Run. Learn. Come back.</strong>Up to 100 points. Early
                  hints cost 20. Misses cost 10.
                </span>
              </p>
            </div>
          </section>
        </main>
      )}
      {resetNotice && (
        <p className="reset-notice" role="status">
          {resetNotice}
        </p>
      )}
      <footer>
        <span>
          CODE REPAIR ARENA <span className="muted">/ MAKE IT CLICK.</span>
        </span>
        <div className="footer-progress">
          <span>Progress stays in this browser.</span>
          {!current && (
            <div className="reset-controls">
              <button
                className="text-button"
                disabled={
                  Object.keys(progress.sessions).length === 0 &&
                  Object.keys(progress.bestScores).length === 0 &&
                  progress.streak.best === 0
                }
                onClick={() => {
                  if (!resetProgressWithBackup(progress)) {
                    setResetNotice(
                      "Could not reset safely. Your current progress is unchanged.",
                    );
                    return;
                  }
                  setResetBackup(progress);
                  setProgress(emptyProgress());
                  setResetNotice(
                    "All 118 puzzles reset. Attempts, hints, saved code, scores, and streaks cleared. Undo reset is available below.",
                  );
                }}
              >
                Reset all progress
              </button>
              {resetBackup && (
                <button
                  className="text-button"
                  onClick={() => {
                    const restored = restoreResetBackup();
                    if (!restored) {
                      setResetNotice(
                        "Could not restore progress. Your recovery copy is still saved.",
                      );
                      return;
                    }
                    setProgress(restored);
                    setResetBackup(null);
                    setResetNotice("Previous progress restored.");
                  }}
                >
                  Undo reset
                </button>
              )}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
