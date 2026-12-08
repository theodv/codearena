# Code Repair Arena

A static Python debugging arcade. Fix an almost-correct solution in **Repair**, or submit a counterexample in **Break It**. **118 playable puzzles**: 110 collection Repair challenges plus eight original arcade puzzles. The originals cover sliding window, two pointers, binary search, prefix sums, stack, hash map, BFS, and intervals (5 Repair, 3 Break It).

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

### Quick deploy with Netlify

1. Run `npm ci` and `npm run build`, or unzip the prepared `outputs/code-repair-arena-dist.zip`.
2. Sign in to Netlify, choose its Free plan, and open https://app.netlify.com/drop.
3. Drop the built `dist/` folder (or the unzipped folder with `index.html` directly inside). Upload the built output rather than the source repository. Share the resulting HTTPS URL.
4. On the live URL, open a puzzle and run its code once to verify the Pyodide download, worker execution, and share controls. Each visitor starts with their own empty local progress; development-browser progress is not part of the build.

For automatic deployment, push this repository to GitHub, import it into Netlify, and select the production branch. `netlify.toml` supplies build command `npm run build`, publish directory `dist`, and Node 24. No environment secrets or backend configuration are needed. Future pushes trigger new builds. Manual updates require rebuilding and uploading the latest output again. Hosting remains subject to the provider's Free-plan usage limits.

### Reset local progress

The home/library footer has **Reset all progress**. It clears saved code/input drafts, attempts, hints, run history, completions, best scores, and all streak fields for this browser and origin. All 118 puzzle definitions remain intact. **Undo reset** restores the last snapshot, even after a refresh. If the backup cannot be saved, reset does not proceed. Clearing the browser's site data also removes the recovery copy. Reset does not modify another device's or the deployed site's storage.

## How to play

- Daily challenge: one puzzle chosen from the ordered puzzle list by the UTC calendar day. It changes at 00:00 UTC, for everyone at the same time.
- Practice: select one of the eight original pattern cards, or play any of the 110 challenges in Study library. Practice results do not increase the daily streak.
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
  puzzles/       Original arcade + collection JSON, Zod schema, validation tests
  catalog/       Official title/link/membership snapshot, search/filter logic
  runner/        CodeRunner contract, PyodideRunner, worker, Python harness
  game/          Daily selection, UTC streaks, scoring, persistence, judging
  components/    CodeMirror editor and puzzle flow
  App.tsx        Home/practice selection and progress coordination
scripts/
  validate-puzzles.ts   Node + Pyodide executable puzzle validation
  NodePyodideRunner.ts  Deadline-protected worker_threads validator runner
```

The execution boundary is `CodeRunner.run({ code, entrypoint, cases, timeoutMs }): Promise<RunResult>`. The contract carries per-case `ok`, `output`, `error`, and `timedOut`; `ok` means execution succeeded, while the judge determines whether the game objective passed.

`PyodideRunner` lazily loads a module worker once. It waits for a ready message before starting the default 2-second case deadline. Cases execute sequentially with fresh Python globals. An external main-thread timer terminates the worker on timeout, and the next case creates a new worker. Loading has a separate 60-second deadline. Exceptions are returned as data. Printed output is discarded, JSON return values are capped at 10,000 characters, and errors at 1,000 characters. Output-cap errors count as execution errors. A worker keeps infinite Python loops off the UI thread; WebAssembly memory is still bounded by the browser, not a configurable per-case memory quota.

A future `ServerSandboxRunner` can implement the same interface and replace the runner construction in `PuzzlePage.tsx`. It should send requests to an isolated service with CPU, wall-time, memory, output, filesystem, and network limits, and map responses to the existing per-case results. No server adapter is stubbed in this MVP. A worker is a responsiveness boundary, not a security sandbox against hostile Python/JavaScript interop. Because this is a browser-only game, puzzle references and tests are inspectable, and local scores are editable.

## Verification

Unit tests cover deterministic daily rotation, UTC offsets and DST boundaries, same-day deduplication, consecutive and missed days, year boundaries, score penalties/floor, schema rejection, input-domain validation, result judging, worker reuse, load failure recovery, timeout termination, and worker recreation. The executable validator runs all puzzle programs and checks the real Python harness's exception, output-cap, stdout, and fresh-scope behavior.

## Scope and next steps

The requested MVP is implemented without multiplayer, authentication, tracing, or complexity modes. Nothing in the execution path is mocked in the app. Deployment is a separate next step: publish `dist/` to your preferred static host, then share the URL with friends. The planned server sandbox is intentionally unimplemented.

## iPhone and mobile Safari

The phone layout uses 44px or larger main touch controls, 16px editor/input text, safe-area insets on all relevant screen edges, and a bottom navigation bar for Play and Study library. In a puzzle, Run/Hint/Reset are docked near the thumb. The move estimate becomes a compact strip above the editor, leaving the full phone width for code. The editing toolbar offers four-space indent, outdent, parentheses, brackets, colon, quotes, Undo, and Redo. Running code temporarily locks the existing editor without discarding its selection or undo history.

The viewport meta tag enables `viewport-fit=cover` without disabling zoom. A `visualViewport` listener accounts for the software keyboard and viewport panning, moves the editing controls above its inset, and avoids mistaking pinch zoom or the address bar for a keyboard. Layouts also adapt to short landscape screens. These are Safari-targeted adaptations; a desktop viewport test does not reproduce an actual iPhone software keyboard.

To test on a phone, run `npm run preview -- --port 5187` after building and open Vite's printed **Network** URL on a phone connected to the same Wi-Fi. `localhost` on the phone refers to the phone itself. Internet is needed for the first Pyodide download. Clipboard access on plain HTTP may be unavailable; the share string remains selectable. Deploy over HTTPS for normal clipboard support.

## Playable Grind 75 and NeetCode Blind 75

Open **Study library**, or navigate directly to `#library`. All **75 Grind 75 entries** and **75 Blind 75 entries** are playable, with their 40 shared entries deduplicated into **110 distinct Repair puzzles**. Each contains an original Python implementation, an intentional bug, ten categorized tests, an example with an explanation, and three hint tiers. Search, collection, and pattern filters combine and remain selected when returning from a puzzle. Completed challenges show their best score and a Review button. The daily rotation includes all 118 puzzles.

“Neet 75” means the **Blind 75 on NeetCode**, rather than NeetCode 150. Official names appear as puzzle titles, with links to the original statements and available NeetCode walkthroughs. Descriptions, code, explanations, and hints here are original writing; full third-party statements and editorials are not copied. These are adapted debugging exercises, rather than replicas of the source site's submission interface.

Inputs are JSON-compatible arguments to `solve(...)`, with the exact contract printed on each puzzle. Linked lists use value arrays; cyclic lists additionally take the tail's target index. Trees use compact level-order arrays with `null` for missing children. Graphs use labeled adjacency lists or vertex-count/edge-list arguments. Class-design exercises accept operation arrays and return one result per operation (`null` for updates); the running-median exercise returns a median after each inserted number. Tree codecs and string codecs test an encode/decode round trip. Necessary node classes and adapters are included in the editable Python source.

`comparison` defaults to `exact`. Collection puzzles may use `unordered` (outer order ignored), `unordered-nested` (both levels ignored), or `adjacency` (neighbor order ignored, vertex order retained). Multiplicity is always preserved. Longest Palindromic Substring accepts any maximum-length palindrome occurring in the input; Alien Dictionary accepts any alphabet satisfying every ordering constraint and containing exactly the input letters. The same judge drives both individual results and category squares. The finite performance fixtures are bounded by the per-case deadline; they do not prove an asymptotic complexity bound.

Membership and title/link metadata were verified on **2026-12-08** from these primary sources:

- [Grind 75](https://www.techinterviewhandbook.org/grind75/) and the author's [published QuestionGroups metadata](https://github.com/yangshun/tech-interview-handbook/blob/main/apps/website/contents/_components/QuestionGroups.json).
- [Blind 75 on NeetCode](https://neetcode.io/practice/practice/blind75) and NeetCode's [published problem-site metadata](https://github.com/neetcode-gh/leetcode/blob/main/.problemSiteData.json), filtered by `blind75`.

The catalog, code, and test fixtures are bundled in the static app; browsing or playing does not require a source-site account. Node validation executes every reference and buggy program in a separate Pyodide worker with per-case deadlines, checks examples, catches every intended bug, verifies output/error handling, and exercises timeout termination and recovery. Unit tests additionally require one playable puzzle per catalog entry and check alternative valid outputs. When changing collection puzzles, edit `src/puzzles/collections.json`, preserve source IDs, and run all three verification commands above.

## Visual design

The Arena uses a restrained puzzle-board theme: a daily code position, geometric pieces based on each algorithm pattern, tactile category squares, and a tile-flip victory board. The daily preview is read-only and performs no Python execution. Its five neutral target tiles explain the Repair win condition; actual pass/fail history appears after running a puzzle. Break It victories show one success tile for the counterexample.

Space Grotesk and DM Sans are bundled locally through Fontsource; viewing the interface does not contact a font service. SVG marks and pattern pieces are original code assets in `src/components/ArcadeArt.tsx`. Press feedback, tile animations, and confetti respect reduced-motion preferences. The iPhone-safe controls and keyboard viewport handling remain in place.
