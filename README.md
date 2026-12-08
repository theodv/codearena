# Code Repair Arena

A static Python debugging arcade. Fix an almost-correct solution in **Repair**, or submit a counterexample in **Break It**. Eight original puzzles cover sliding window, two pointers, binary search, prefix sums, stack, hash map, BFS, and intervals (5 Repair, 3 Break It).

## Run locally

Use Node 22.12+ in the Node 22 release line, or Node 24+.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The first Run downloads Pyodide 0.27.7 from jsDelivr; internet access is required for that download. Later cases reuse the loaded runtime. Python runs only in a Web Worker.

```sh
npm test                  # Vitest unit tests
npm run validate-puzzles  # Execute every reference and buggy solution with Node + Pyodide
npm run build             # Strict TypeScript check and static build
npm run preview           # Serve the production build locally
```

## Deploy for free

Run `npm run build` and publish the contents of `dist/` to a static host. No environment variables, server, database, accounts, or SPA rewrite rules are needed. Use the host's Vite preset or configure build command `npm run build`, output directory `dist`. Relative asset paths also support deployment under a subdirectory. Serve over HTTPS for clipboard support; manual copying still works when clipboard access is unavailable.

## How to play

- Daily challenge: one puzzle chosen from the ordered puzzle list by the UTC calendar day. It changes at 00:00 UTC, for everyone at the same time.
- Practice: select a puzzle under its pattern card. Practice results do not increase the daily streak.
- Repair: edit the Python function, then run every supplied test. All must pass. The live side meter shows M1, M2, etc. as an estimate of line edits to one known passing solution; a move inserts, deletes, or replaces one nonblank, non-comment line. It is not a guarantee of the minimum distance to any valid fix. Alternate solutions may pass sooner. There is no edit limit, and passing tests overrides the estimate with Passed. M0 automatically checks all tests after a short editing pause. A successful check opens a congratulations dialog with confetti and a Next problem button. Next problem enters the next unfinished practice session, wrapping around the puzzle list; daily streaks only change for daily completions. Other valid solutions still work with the Run button.
- Break It: the displayed Python is read-only. Enter an outer JSON array containing the function arguments. A valid reference result must differ from the flawed solution, or the flawed solution must throw or time out.
- Score: `max(10, 100 − 10 × failed attempts − 20 × manual hint used)`. A successful attempt has no cost. Input validation and runtime download failures do not count as attempts. Reset restores code without clearing attempts or hint penalties.
- Each incorrect run automatically reveals the next hint tier: Nudge, Direction, then a concrete fix (or a counterexample for Break It). Guidance appears below the editor and caps at tier 3. Automatic hints add no extra penalty beyond the failed-attempt cost. The manual Hint / Next hint button reveals the next tier early for a one-time 20-point cost; reviewing already-unlocked hints is free. Dismiss hides guidance until the next failure or manual reveal. Hint tiers persist across refreshes, and Reset does not rewind them. A solved session stays solved; daily and practice sessions are separate.
- Attempts, code drafts, input drafts, hints, completions, per-puzzle best scores, current streak, last completed UTC date, and best streak are stored in localStorage. Browser storage is the only persistence; it is not shared between devices. A missed UTC day resets the active streak. Clearing site data resets progress.
- Every completed run adds a row to the saved run history: five category squares per Repair run, or one square indicating whether a Break It input exposed the bug. Attempts remain unlimited. Reset retains the history and penalties. Existing saved sessions keep their progress; only new runs have history rows. Legacy per-test rows remain labeled and are omitted from category-grid sharing when new category rows exist. Saved Repair completions from an older suite version must be checked again against the expanded suite; old scores and streaks remain intact. Successful rechecks do not count as failed attempts.
- Copy the result after solving, including its spoiler-free square grid. The fixed Repair order is Basic, Empty/minimal, Boundary, Duplicates/negatives, Performance. Every category contains two tests. Green means every test passed; red means none passed; yellow means mixed results or a 2-second timeout. Timeout squares carry ! and mixed squares ~. Large input tests use up to thousands of elements; this checks the per-case deadline, not asymptotic complexity. Challenge numbers are days since 1970-01-01, plus one, so numbering is stable without a backend.

## Add a puzzle

Append an object to `src/puzzles/puzzles.json`. `src/puzzles/schema.ts` validates the list using Zod at import time. Keep IDs unique and preserve the existing order if you want established daily selection to remain predictable (changing list length changes the schedule).

```json
{
  "id": "unique-id",
  "title": "Your original title",
  "pattern": "sliding window",
  "difficulty": 1,
  "description": "Explain the contract and valid input domain.",
  "example": {
    "args": [3],
    "expected": 3,
    "explanation": "Return the supplied number unchanged."
  },
  "mode": "repair",
  "buggyCode": "def solve(x):\n    return x - 1\n",
  "referenceCode": "def solve(x):\n    return x\n",
  "entrypoint": "solve",
  "testSuiteVersion": 2,
  "tests": [{ "args": [3], "expected": 3, "category": "basic" }],
  "hint": "Point toward the mistake without giving the edit away.",
  "hints": [
    {
      "title": "Nudge",
      "text": "Check whether the returned value matches the contract."
    },
    {
      "title": "Direction",
      "text": "The final subtraction changes the supplied value."
    },
    {
      "title": "Concrete fix",
      "text": "Return the argument directly.",
      "code": "return x"
    }
  ],
  "bugExplanation": "Explain the error after solving."
}
```

Every puzzle must provide exactly three `hints`, each with a title and text; the final tier should include a concrete `code` snippet or JSON counterexample. Keep the legacy `hint` field for compatibility. The abbreviated example above shows one test; a valid puzzle must cover all five category IDs: `basic`, `minimal`, `boundary`, `duplicates-negatives`, and `performance`. Add multiple cases per category and increase `testSuiteVersion` when changing a Repair suite. Tests are required in both modes. Include at least one exposing the bug and boundary cases. Use JSON-serializable inputs and outputs. Break It puzzles also need domain validation in `src/game/breakInput.ts` and an initial input in `PuzzlePage.tsx`; reject invalid counterexamples before executing. Run `npm run validate-puzzles`, `npm test`, and `npm run build` after edits.

## Architecture

```text
src/
  puzzles/       JSON data, Zod schema, and schema tests
  runner/        CodeRunner contract, PyodideRunner, worker, Python harness
  game/          Daily selection, UTC streaks, scoring, persistence, judging
  components/    CodeMirror editor and puzzle flow
  App.tsx        Home/practice selection and progress coordination
scripts/
  validate-puzzles.ts   Node + Pyodide executable puzzle validation
```

The execution boundary is `CodeRunner.run({ code, entrypoint, cases, timeoutMs }): Promise<RunResult>`. The contract carries per-case `ok`, `output`, `error`, and `timedOut`; `ok` means execution succeeded, while the judge determines whether the game objective passed.

`PyodideRunner` lazily loads a module worker once. It waits for a ready message before starting the default 2-second case deadline. Cases execute sequentially with fresh Python globals. An external main-thread timer terminates the worker on timeout, and the next case creates a new worker. Loading has a separate 60-second deadline. Exceptions are returned as data. Printed output is discarded, JSON return values are capped at 10,000 characters, and errors at 1,000 characters. Output-cap errors count as execution errors. A worker keeps infinite Python loops off the UI thread; WebAssembly memory is still bounded by the browser, not a configurable per-case memory quota.

A future `ServerSandboxRunner` can implement the same interface and replace the runner construction in `PuzzlePage.tsx`. It should send requests to an isolated service with CPU, wall-time, memory, output, filesystem, and network limits, and map responses to the existing per-case results. No server adapter is stubbed in this MVP. A worker is a responsiveness boundary, not a security sandbox against hostile Python/JavaScript interop. Because this is a browser-only game, puzzle references and tests are inspectable, and local scores are editable.

## Verification

Unit tests cover deterministic daily rotation, UTC offsets and DST boundaries, same-day deduplication, consecutive and missed days, year boundaries, score penalties/floor, schema rejection, input-domain validation, result judging, worker reuse, load failure recovery, timeout termination, and worker recreation. The executable validator runs all puzzle programs and checks the real Python harness's exception, output-cap, stdout, and fresh-scope behavior.

## Scope and next steps

The requested MVP is implemented without multiplayer, authentication, tracing, or complexity modes. Nothing in the execution path is mocked in the app. Deployment is a separate next step: publish `dist/` to your preferred static host, then share the URL with friends. The planned server sandbox is intentionally unimplemented.
