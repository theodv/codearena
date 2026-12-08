import { loadPyodide } from "pyodide";
import { puzzles } from "../src/puzzles/index";
import { executePython } from "../src/runner/python";
import type { CaseResult } from "../src/runner/types";
import { equal } from "../src/game/judge";
import assert from "node:assert/strict";
const py = await loadPyodide();
const run = (code: string, entrypoint: string, args: unknown[]): CaseResult => {
  py.globals.set("_source", code);
  py.globals.set("_entry", entrypoint);
  py.globals.set("_args", JSON.stringify(args));
  return JSON.parse(py.runPython(executePython) as string) as CaseResult;
};
for (const puzzle of puzzles) {
  let failures = 0;
  for (const test of [...puzzle.tests, puzzle.example]) {
    const reference = run(puzzle.referenceCode, puzzle.entrypoint, test.args);
    assert(reference.ok, `${puzzle.id}: reference throws: ${reference.error}`);
    assert.deepEqual(
      reference.output,
      test.expected,
      `${puzzle.id}: incorrect reference`,
    );
    const buggy = run(puzzle.buggyCode, puzzle.entrypoint, test.args);
    if (!buggy.ok || !equal(buggy.output, reference.output)) failures++;
  }
  assert(failures > 0, `${puzzle.id}: bug was not detected`);
  if (puzzle.mode === "break") {
    const args = JSON.parse(puzzle.hints[2].code!);
    const reference = run(puzzle.referenceCode, puzzle.entrypoint, args);
    const buggy = run(puzzle.buggyCode, puzzle.entrypoint, args);
    assert(
      reference.ok && (!buggy.ok || !equal(buggy.output, reference.output)),
      `${puzzle.id}: final hint must expose the bug`,
    );
  }
  console.log(
    `✓ ${puzzle.id}: reference passes, bug caught by ${failures} case(s)`,
  );
}
assert.match(
  run('def solve():\n    raise ValueError("test failure")', "solve", []).error!,
  /ValueError: test failure/,
);
assert.match(
  run("def solve():\n    return list(range(10000))", "solve", []).error!,
  /Output exceeds/,
);
assert.equal(
  run('def solve():\n    print("quiet output")\n    return 7', "solve", [])
    .output,
  7,
);
assert.equal(
  run('def solve():\n    return "solve" in globals()', "solve", []).output,
  true,
);
assert.equal(
  run('def solve():\n    return "readings" in globals()', "solve", []).output,
  false,
);
console.log(
  `Validated ${puzzles.length} puzzles; Python exception, output cap, stdout, and scope checks pass.`,
);
