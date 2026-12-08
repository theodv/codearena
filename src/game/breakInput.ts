import type { Puzzle } from "../puzzles/schema";
export function parseBreakInput(puzzle: Puzzle, text: string): unknown[] {
  if (text.length > 10000)
    throw new Error("Keep your input under 10,000 characters.");
  const args: unknown = JSON.parse(text);
  if (!Array.isArray(args))
    throw new Error("Enter a JSON array of function arguments.");
  const ints = (v: unknown): v is number[] =>
    Array.isArray(v) && v.every((x) => Number.isSafeInteger(x));
  if (
    puzzle.id === "cargo-pair" &&
    !(
      args.length === 2 &&
      ints(args[0]) &&
      Number.isSafeInteger(args[1]) &&
      args[0].every((v, i, a) => i === 0 || a[i - 1] <= v)
    )
  )
    throw new Error(
      "Use a sorted integer list and an integer target: [[2,4,7], 9].",
    );
  if (
    puzzle.id === "bracket-radio" &&
    !(
      args.length === 1 &&
      typeof args[0] === "string" &&
      /^[()]*$/.test(args[0])
    )
  )
    throw new Error('Use one string containing only parentheses: ["()"].');
  if (
    puzzle.id === "studio-bookings" &&
    !(
      args.length === 1 &&
      Array.isArray(args[0]) &&
      args[0].every((x) => ints(x) && x.length === 2 && x[0] < x[1])
    )
  )
    throw new Error("Use intervals with integer start < end: [[[1,3],[4,6]]].");
  return args;
}
