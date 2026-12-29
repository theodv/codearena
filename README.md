# Code Repair Arena

Code Repair Arena is a browser-based Python debugging game for practicing data structures and algorithms. Repair challenges start with a nearly correct solution and a small, intentional mistake. In Break It, find an input that exposes a flaw in the displayed solution.

The app includes a daily challenge, practice library, streaks, score tracking, hints, and a CodeMirror editor. Python runs in Pyodide inside a Web Worker. Progress is stored in the browser; there is no account or backend.

## Challenges

There are 118 playable puzzles: eight original arcade challenges and 110 distinct challenges adapted from Grind 75 and NeetCode's Blind 75. The study lists share 40 problems. Each puzzle has categorized tests, an example, three hint levels, and an intentional bug designed to be a small repair.

Descriptions, code, hints, and explanations are written for this project. Puzzle titles link to the original problem pages; full third-party problem statements and editorials are not included.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The first code run downloads Pyodide 0.27.7 from jsDelivr, so an internet connection is required. Later runs reuse the loaded runtime.

## Checks

```sh
npm test                  # Unit tests
npm run validate-puzzles  # Run every puzzle with Node and Pyodide
npm run build             # TypeScript check and production build
```

## Deploy

The app is a static Vite site. Build it with `npm run build` and publish `dist/` to a static host. No environment variables or SPA rewrite rules are needed. The app uses hash-based navigation and relative asset paths.

For AWS Amplify Hosting, connect this GitHub repository and the `main` branch. Use `npm ci` as the install command, `npm run build` as the build command, and `dist` as the output directory. Amplify redeploys when changes are pushed to the connected branch. Review AWS hosting limits and pricing before publishing.

After deployment, open the HTTPS site and run a puzzle to confirm the Pyodide download and Web Worker execution. The first run requires network access to jsDelivr.

## Architecture

- `src/puzzles/` contains the puzzle JSON and Zod schemas.
- `src/game/` contains judging, daily selection, streaks, scoring, and local persistence.
- `src/components/` contains the React interface and CodeMirror editor.
- `src/runner/` defines the `CodeRunner` interface and the browser Pyodide worker.
- `scripts/` contains the Node + Pyodide puzzle validator.

The runner accepts Python source, an entrypoint, argument cases, and a timeout. It returns one result per case, including output, errors, and timeout status. The browser runner loads Pyodide once, runs cases sequentially in a worker, and recreates the worker after a timeout. A server-side runner could implement the same interface in a future version.

The Web Worker keeps Python execution off the UI thread; it is not a security sandbox for hostile code. Puzzle code, tests, and local scores are available to the browser.

## Add a puzzle

Add an entry to `src/puzzles/puzzles.json` using the schema in `src/puzzles/schema.ts`. Include a valid reference solution, a buggy solution with a one- or two-line mistake, tests for all five categories, an example, three hint levels, and a post-solve explanation. Keep IDs unique. Changing the puzzle list or its order changes the deterministic daily rotation.

Run `npm run validate-puzzles`, `npm test`, and `npm run build` before committing. The validator checks that each reference passes and each intended bug is caught.

## Progress and execution

Progress, code drafts, scores, hints, and streaks are saved in `localStorage` for the current browser and origin. They do not sync across devices. Clearing site data removes that progress.

Python output is capped at 10,000 characters, error messages at 1,000 characters, and each case has a two-second default timeout. Execution errors are returned to the interface without crashing the app.
