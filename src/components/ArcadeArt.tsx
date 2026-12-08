import type { ReactNode } from "react";
export function ArenaMark() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="17" height="17" rx="4" fill="currentColor" />
      <rect x="25" y="2" width="17" height="17" rx="4" fill="#b8cd66" />
      <rect x="2" y="25" width="17" height="17" rx="4" fill="#e89a77" />
      <rect
        x="25"
        y="25"
        width="17"
        height="17"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="m29 34 3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
/** Geometric game pieces encode the puzzle's underlying pattern. */
export function PatternGlyph({
  pattern,
  className = "",
}: {
  pattern: string;
  className?: string;
}) {
  const p = pattern.toLowerCase();
  let shapes: ReactNode;
  if (/tree|bfs|graph|trie|dfs/.test(p))
    shapes = (
      <>
        <path d="m32 12-17 20m17-20 17 20M15 32 6 51m9-19 10 19m24-19-10 19m10-19 9 19" />
        <circle cx="32" cy="12" r="6" />
        <circle cx="15" cy="32" r="6" />
        <circle cx="49" cy="32" r="6" />
        <circle cx="6" cy="51" r="4" />
        <circle cx="25" cy="51" r="4" />
        <circle cx="39" cy="51" r="4" />
        <circle cx="58" cy="51" r="4" />
      </>
    );
  else if (/sliding|window/.test(p))
    shapes = (
      <>
        <rect x="4" y="22" width="11" height="20" rx="3" />
        <rect x="20" y="22" width="11" height="20" rx="3" />
        <rect x="36" y="22" width="11" height="20" rx="3" />
        <rect x="52" y="22" width="8" height="20" rx="3" />
        <rect
          x="17"
          y="14"
          width="34"
          height="36"
          rx="6"
          fill="none"
          strokeWidth="3"
        />
      </>
    );
  else if (/stack|heap/.test(p))
    shapes = (
      <>
        <rect x="11" y="8" width="42" height="11" rx="3" />
        <rect x="11" y="27" width="42" height="11" rx="3" />
        <rect x="11" y="46" width="42" height="11" rx="3" />
      </>
    );
  else if (/binary search/.test(p))
    shapes = (
      <>
        <path d="M8 14h48M17 32h30M25 50h14" strokeWidth="7" />
        <circle cx="32" cy="14" r="6" />
        <circle cx="32" cy="32" r="6" />
        <circle cx="32" cy="50" r="6" />
      </>
    );
  else if (/pointer|linked/.test(p))
    shapes = (
      <>
        <rect x="5" y="23" width="15" height="18" rx="4" />
        <rect x="44" y="23" width="15" height="18" rx="4" />
        <path
          d="M20 32h24m-7-6 7 6-7 6M12 10h40m-7-5 7 5-7 5M52 54H12m7-5-7 5 7 5"
          fill="none"
        />
      </>
    );
  else if (/interval|prefix/.test(p))
    shapes = (
      <>
        <path d="M8 14h29M24 32h32M8 50h42" strokeWidth="9" />
        <circle cx="8" cy="14" r="5" />
        <circle cx="37" cy="14" r="5" />
        <circle cx="24" cy="32" r="5" />
        <circle cx="56" cy="32" r="5" />
        <circle cx="8" cy="50" r="5" />
        <circle cx="50" cy="50" r="5" />
      </>
    );
  else
    shapes = (
      <>
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={r * 3 + c}
              x={6 + c * 19}
              y={6 + r * 19}
              width="13"
              height="13"
              rx="3"
              fill={r === c ? "currentColor" : "none"}
            />
          )),
        )}
      </>
    );
  return (
    <svg
      className={`pattern-glyph ${className}`}
      viewBox="0 0 64 64"
      fill="var(--glyph-fill, #dce98b)"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shapes}
    </svg>
  );
}
export function VictoryBoard({ mode }: { mode: "repair" | "break" }) {
  return (
    <div className={`victory-board victory-${mode}`} aria-hidden="true">
      {Array.from({ length: mode === "repair" ? 5 : 1 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${i * 75}ms` }}>
          ✓
        </span>
      ))}
    </div>
  );
}
export function GameIcon({
  name,
  className = "",
}: {
  name: "play" | "packs" | "flame" | "star" | "bolt" | "trophy";
  className?: string;
}) {
  const paths = {
    play: (
      <>
        <rect x="3" y="6" width="26" height="20" rx="8" />
        <path d="M10 12v8m-4-4h8m8-2h.1m4 4h.1" />
      </>
    ),
    packs: (
      <>
        <rect x="4" y="5" width="24" height="23" rx="4" />
        <path d="M4 12h24M12 5v23" />
      </>
    ),
    flame: (
      <path d="M17 3c2 8-7 9-4 15 2-1 4-3 5-5 6 4 8 9 4 14-4 5-14 3-16-3C2 14 13 12 17 3Z" />
    ),
    star: <path d="m16 3 4 8 9 1-7 7 2 10-8-5-8 5 2-10-7-7 9-1Z" />,
    bolt: <path d="m19 2-14 17h9l-1 11 14-18h-9Z" />,
    trophy: (
      <>
        <path d="M9 5h14v9c0 10-14 10-14 0V5Zm0 2H3v4c0 5 4 7 7 7m13-11h6v4c0 5-4 7-7 7M16 22v7m-6 0h12" />
      </>
    ),
  };
  return (
    <svg
      className={`game-icon ${className}`}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
