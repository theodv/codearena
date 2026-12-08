import { NodePyodideRunner } from "./NodePyodideRunner";
import { puzzles } from "../src/puzzles/index";
import type { CaseResult } from "../src/runner/types";
import { equal, repairPass } from "../src/game/judge";
import assert from "node:assert/strict";
const runner = new NodePyodideRunner();
const run = async (
  code: string,
  entrypoint: string,
  args: unknown[],
): Promise<CaseResult> =>
  (await runner.run({ code, entrypoint, cases: [args], timeoutMs: 2000 }))
    .results[0];
try {
  for (const puzzle of puzzles) {
    let failures = 0;
    for (const test of [...puzzle.tests, puzzle.example]) {
      const reference = await run(
        puzzle.referenceCode,
        puzzle.entrypoint,
        test.args,
      );
      assert(
        reference.ok,
        `${puzzle.id}: reference throws: ${reference.error}`,
      );
      assert.deepEqual(
        reference.output,
        test.expected,
        `${puzzle.id}: incorrect reference`,
      );
      assert(
        repairPass(reference, test.expected, puzzle.comparison, test.args),
        `${puzzle.id}: judge rejects the reference`,
      );
      const buggy = await run(puzzle.buggyCode, puzzle.entrypoint, test.args);
      if (!repairPass(buggy, test.expected, puzzle.comparison, test.args))
        failures++;
    }
    assert(failures > 0, `${puzzle.id}: bug was not detected`);
    if (puzzle.mode === "repair") {
      const first = puzzle.tests[0];
      assert(
        !repairPass(
          await run(puzzle.buggyCode, puzzle.entrypoint, first.args),
          first.expected,
          puzzle.comparison,
          first.args,
        ),
        `${puzzle.id}: initial failing case must expose the bug`,
      );
    }
    if (puzzle.mode === "break") {
      const args = JSON.parse(puzzle.hints[2].code!);
      const reference = await run(
        puzzle.referenceCode,
        puzzle.entrypoint,
        args,
      );
      const buggy = await run(puzzle.buggyCode, puzzle.entrypoint, args);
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
    (
      await run(
        'def solve():\n    raise ValueError("test failure")',
        "solve",
        [],
      )
    ).error!,
    /ValueError: test failure/,
  );
  assert.match(
    (await run("def solve():\n    return list(range(10000))", "solve", []))
      .error!,
    /Output exceeds/,
  );
  assert.equal(
    (
      await run(
        'def solve():\n    print("quiet output")\n    return 7',
        "solve",
        [],
      )
    ).output,
    7,
  );
  assert.equal(
    (await run('def solve():\n    return "solve" in globals()', "solve", []))
      .output,
    true,
  );
  assert.equal(
    (await run('def solve():\n    return "readings" in globals()', "solve", []))
      .output,
    false,
  );
  console.log(
    `Validated ${puzzles.length} puzzles; Python exception, output cap, stdout, and scope checks pass.`,
  );

  const timeout = await runner.run({
    code: "def solve():\n    while True: pass",
    entrypoint: "solve",
    cases: [[]],
    timeoutMs: 50,
  });
  assert.equal(timeout.results[0].timedOut, true);
  assert.equal(
    (await run("def solve():\n    return 42", "solve", [])).output,
    42,
  );
  console.log("Worker timeout and restart verified.");
} finally {
  await runner.dispose();
}
