import { PatternGlyph, GameIcon } from "./ArcadeArt";
import { useState } from "react";
import {
  catalog,
  filterStudyProblems,
  studyPatterns,
  type Collection,
} from "../catalog";
const names = { grind75: "Grind 75", blind75: "Blind 75" };
export function StudyLibrary({
  hidden,
  onPlay,
  bestScores,
}: {
  hidden: boolean;
  onPlay: (id: string) => void;
  bestScores: Record<string, number>;
}) {
  const [collection, setCollection] = useState<Collection | "all">("grind75"),
    [query, setQuery] = useState(""),
    [pattern, setPattern] = useState("all");
  const problems = filterStudyProblems({ collection, query, pattern });
  return (
    <main className="study-library" id="library" hidden={hidden}>
      <div className="library-intro">
        <div className="library-title-row">
          <div>
            <p className="eyebrow">110 POSITIONS. ONE CLEAR OBJECTIVE.</p>
            <h1>
              A good puzzle.
              <br />
              <em>Then another.</em>
            </h1>
            <p>Choose a pattern, repair the logic, turn the board green.</p>
          </div>
          <div className="library-emblem" aria-hidden="true">
            <PatternGlyph pattern="sliding window" />
            <span>FIND YOUR NEXT MOVE</span>
          </div>
        </div>
        <div className="library-source-links">
          {catalog.sources.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.title}
            </a>
          ))}
        </div>
      </div>
      <div className="library-filters">
        <div
          className="collection-tabs"
          role="group"
          aria-label="Problem collection"
        >
          {(["grind75", "blind75", "all"] as const).map((id) => (
            <button
              key={id}
              aria-pressed={collection === id}
              onClick={() => setCollection(id)}
            >
              {id === "all" ? "All" : names[id]}
              <span>{id === "all" ? 110 : 75}</span>
            </button>
          ))}
        </div>
        <div className="library-search">
          <label>
            <span>Find a problem</span>
            <input
              type="search"
              placeholder="Search by name or pattern"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
          </label>
          <label>
            <span>Pattern</span>
            <select
              aria-label="Pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
            >
              <option value="all">All patterns</option>
              {studyPatterns.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="library-results-meta">
        <span role="status">
          {problems.length} {problems.length === 1 ? "problem" : "problems"}
        </span>
        <span>Make it work. Make it all green.</span>
      </div>
      <ul className="study-list">
        {problems.map((p, i) => (
          <li key={p.id} className={`study-problem card-tone-${i % 4}`}>
            <div className="study-problem-heading">
              <PatternGlyph pattern={p.pattern} />
              <div>
                <span className="study-pattern">{p.pattern}</span>
                <h2>
                  <button
                    className="study-title"
                    onClick={() => onPlay(`study-${p.id}`)}
                  >
                    {p.title}
                  </button>
                </h2>
              </div>
              <span
                className={
                  "study-difficulty difficulty-" + p.difficulty.toLowerCase()
                }
              >
                {p.difficulty}
              </span>
            </div>
            <p>{p.summary}</p>
            <div className="study-problem-bottom">
              <div className="study-memberships">
                {p.collections.map((c) => (
                  <span key={c}>{names[c]}</span>
                ))}
              </div>
              <div className="study-actions">
                <button
                  className="primary"
                  onClick={() => onPlay(`study-${p.id}`)}
                  aria-label={`Play ${p.title}`}
                >
                  {bestScores[`study-${p.id}`] ? (
                    `✓ ${bestScores[`study-${p.id}`]} pts · Review`
                  ) : (
                    <>
                      <GameIcon name="play" /> Play Repair
                    </>
                  )}
                </button>
                <a
                  href={p.problemUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Read ${p.title} on LeetCode`}
                >
                  Read problem
                </a>
                {p.walkthroughUrl && (
                  <a
                    href={p.walkthroughUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch the NeetCode walkthrough for ${p.title}`}
                  >
                    Walkthrough
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!problems.length && (
        <div className="library-empty">
          <h2>No positions found.</h2>
          <p>Try a different name or pattern.</p>
          <button
            className="primary"
            onClick={() => {
              setQuery("");
              setPattern("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <p className="library-credit">
        Grind 75 is curated by Yangshun Tay / Tech Interview Handbook. Blind 75
        membership and walkthrough links are from NeetCode’s published catalog.
        Titles belong to their respective sources; summaries here are original.
        Collection snapshot: {catalog.verifiedAt}.
      </p>
    </main>
  );
}
