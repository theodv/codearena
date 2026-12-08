import { useEffect, useState } from "react";
import { puzzles, arcadePuzzles } from "./puzzles";
import { StudyLibrary } from "./components/StudyLibrary";
import { useMobileViewport } from "./components/useMobileViewport";
import { PuzzlePage } from "./components/PuzzlePage";
import {
  activeStreak,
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
    [storageError, setStorageError] = useState(false);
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
    progress.sessions[`daily:${date}:${today.id}`],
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
            //
          </span>
          <span>
            CODE REPAIR<span className="brand-light">ARENA</span>
          </span>
        </button>
        <div className="header-right">
          <span className="local-indicator">
            <i className="status-dot" /> PERSONAL WORKBENCH
          </span>
          <span className="header-streak">
            <b>{streak}</b> day streak
          </span>
        </div>
      </header>
      <nav className="app-nav" aria-label="Main sections">
        <button
          onClick={() => showSection("arena")}
          aria-current={section === "arena" ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden="true">
            ⌘
          </span>{" "}
          Play arena <span className="nav-count">08</span>
        </button>
        <button
          onClick={() => showSection("library")}
          aria-current={section === "library" ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden="true">
            ▤
          </span>{" "}
          Study library <span className="nav-count">110</span>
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
          session={progress.sessions[key]}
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
              <p className="eyebrow">FIELD EXERCISES IN FINDING FAULTS</p>
              <h1>
                Find the fault.
                <br />
                <span>Make the fix.</span>
              </h1>
              <p className="hero-sub">
                118 almost-right Python programs. One loose thread in each.
                <br />
                Pull it apart, patch it up, and call it a good day’s work.
              </p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="specimen-top">
                <span>FAULT STUDY / 001</span>
                <span>PYTHON</span>
              </div>
              <div className="specimen-code">
                <span className="specimen-line">
                  01 <b>for</b> i <b>in</b> range(n <del>- 1</del>):
                </span>
                <span className="specimen-line">02 check(items[i])</span>
              </div>
              <div className="fault-annotation">
                <span>↑</span> ONE STEP TOO SOON.
              </div>
              <div className="specimen-bottom">
                <span>SYMPTOM: LAST ITEM MISSED</span>
                <span className="specimen-stamp">REPAIRABLE</span>
              </div>
            </div>
          </div>
          <div className="daily-grid">
            <section className="daily-card">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">01 / DAILY ASSIGNMENT</span>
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
                      ? "The logic is close. One detail is off. Can you fix it?"
                      : "Looks convincing. Find the input that proves it wrong."}
                  </p>
                </div>
                <span className="challenge-symbol" aria-hidden="true">
                  {today.mode === "repair" ? "R" : "B"}
                </span>
              </div>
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
                  {dailyDone ? "View result" : "Enter the arena"} <span>↗</span>
                </button>
              </div>
            </section>
            <section className="streak-card">
              <span className="eyebrow">YOUR SERVICE RECORD</span>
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
              <p>A little maintenance goes a long way.</p>
            </section>
          </div>
          <section className="practice-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">02 / THE PARTS DRAWER</span>
                <h2>
                  Pick your repair.<span className="count">08 CASES</span>
                </h2>
              </div>
              <span className="muted small">
                Eight patterns. Eight ways to go wrong.
              </span>
            </div>
            <div className="practice-grid">
              {arcadePuzzles.map((p, i) => (
                <button
                  className="practice-card"
                  key={p.id}
                  onClick={() => open(p.id)}
                >
                  <div className="practice-card-top">
                    <span className="pattern-number">0{i + 1}</span>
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
                    <span>↗</span>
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
          <section className="how-it-works">
            <span className="eyebrow">OPERATING INSTRUCTIONS</span>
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
                  <strong>Run. Learn. Come back.</strong>100 points. Early hints
                  cost 20. Misses cost 10.
                </span>
              </p>
            </div>
          </section>
        </main>
      )}
      <footer>
        <span>
          CODE REPAIR ARENA{" "}
          <span className="muted">/ CHECK. PATCH. REPEAT.</span>
        </span>
        <span>Runs in your browser. Progress stays here.</span>
      </footer>
    </div>
  );
}
