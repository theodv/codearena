export function keyboardInset(
  layoutHeight: number,
  viewport: { height: number; offsetTop: number; scale: number },
  editing: boolean,
): number {
  if (!editing || Math.abs(viewport.scale - 1) > 0.01) return 0;
  const inset = Math.max(
    0,
    Math.round(layoutHeight - viewport.height - viewport.offsetTop),
  );
  return inset > 120 ? inset : 0;
}
