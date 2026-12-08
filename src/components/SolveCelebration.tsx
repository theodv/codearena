import { useEffect, useRef, type CSSProperties } from "react";

export function SolveCelebration({
  title,
  points,
  attempts,
  onNext,
  onDismiss,
}: {
  title: string;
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
                  "#e96532",
                  "#233e50",
                  "#e8c55c",
                  "#428a7d",
                  "#f1e9d9",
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
      <div className="celebration-icon" aria-hidden="true">
        ✓
      </div>
      <p className="eyebrow">REPAIR REPORT / COMPLETE</p>
      <h2 id="celebration-title">Back in working order.</h2>
      <p className="celebration-subtitle">
        You cracked <strong>{title}</strong>.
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
        Next problem <span>→</span>
      </button>
      <button className="text-button celebration-review" onClick={onDismiss}>
        Review my solution
      </button>
    </dialog>
  );
}
