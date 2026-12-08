import { VictoryBoard, GameIcon } from "./ArcadeArt";
import { useEffect, useRef, type CSSProperties } from "react";

export function SolveCelebration({
  title,
  mode,
  points,
  attempts,
  onNext,
  onDismiss,
}: {
  title: string;
  mode: "repair" | "break";
  points: number;
  attempts: number;
  onNext: () => void;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="solve-dialog"
      aria-labelledby="celebration-title"
      onCancel={onDismiss}
    >
      <div className="confetti-burst" aria-hidden="true">
        {Array.from({ length: 42 }, (_, i) => (
          <i
            key={i}
            style={
              {
                "--x": `${Math.sin(i * 2.4) * (150 + i * 4)}px`,
                "--y": `${-140 + ((i * 79) % 560)}px`,
                "--spin": `${i % 2 ? -720 : 720}deg`,
                "--delay": `${(i % 7) * 0.035}s`,
                background: [
                  "#ff8e72",
                  "#b9a0f7",
                  "#ffdb70",
                  "#b9e95f",
                  "#8dd6f5",
                ][i % 5],
              } as CSSProperties
            }
          />
        ))}
      </div>
      <button
        className="celebration-close"
        onClick={onDismiss}
        aria-label="Close congratulations"
      >
        ×
      </button>
      <VictoryBoard mode={mode} />
      <p className="eyebrow">
        {mode === "repair"
          ? "ALL FIVE CATEGORIES. ALL GREEN."
          : "COUNTEREXAMPLE FOUND."}
      </p>
      <h2 id="celebration-title">Well played.</h2>
      <p className="celebration-subtitle">
        You solved <strong>{title}</strong>.
      </p>
      <div className="celebration-stats">
        <span>
          <strong>{points}</strong>points earned
        </span>
        <span>
          <strong>{attempts}</strong>
          {attempts === 1 ? "attempt" : "attempts"}
        </span>
      </div>
      <button className="primary celebration-next" onClick={onNext} autoFocus>
        <GameIcon name="play" /> Next problem
      </button>
      <button className="text-button celebration-review" onClick={onDismiss}>
        Review my solution
      </button>
    </dialog>
  );
}
