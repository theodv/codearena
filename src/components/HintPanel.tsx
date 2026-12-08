import { useEffect, useRef, useState } from "react";
import type { Puzzle } from "../puzzles/schema";
export function HintPanel({
  hints,
  tier,
  onDismiss,
}: {
  hints: Puzzle["hints"];
  tier: number;
  onDismiss: () => void;
}) {
  const [selected, setSelected] = useState(tier - 1);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    setSelected(tier - 1);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    panel.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "nearest",
    });
  }, [tier]);
  const current = hints[selected];
  return (
    <section className="hint-panel" ref={panel} aria-label="Hint guidance">
      <div className="hint-panel-heading">
        <span>A NUDGE IN THE RIGHT DIRECTION</span>
        <button
          className="text-button"
          onClick={onDismiss}
          aria-label="Dismiss hint"
        >
          Dismiss
        </button>
      </div>
      <div className="hint-tiers" aria-label="Unlocked hint levels">
        {hints.map((h, i) => (
          <button
            key={h.title}
            className={i === selected ? "hint-tier-active" : ""}
            disabled={i >= tier}
            onClick={() => setSelected(i)}
            aria-pressed={i === selected}
          >
            {i + 1}. {h.title}
            {i >= tier ? " · locked" : ""}
          </button>
        ))}
      </div>
      <div className="hint-body" role="status">
        <h2>
          {current.title} <span>{selected + 1} / 3</span>
        </h2>
        <p>{current.text}</p>
        {current.code && (
          <pre>
            <code>{current.code}</code>
          </pre>
        )}
      </div>
      <p className="hint-panel-footnote">
        {tier < 3
          ? "An incorrect run unlocks the next level."
          : "All three levels are unlocked."}{" "}
        Automatic guidance adds no extra penalty.
      </p>
    </section>
  );
}
