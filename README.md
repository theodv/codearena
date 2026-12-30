# Code Repair Arena

**Live app:** [codearena-amplify.amplify.app](https://codearena-amplify.amplify.app/)

**Source:** [github.com/theodv/codearena](https://github.com/theodv/codearena)

Code Repair Arena is a browser-based DSA practice game built around debugging. Players repair nearly correct Python solutions or find an input that exposes a flaw. The app combines a daily challenge, practice sets, categorized test results, progressive hints, scoring, and streak tracking.

## Project highlights

- 118 playable puzzles across common data-structure and algorithm patterns, including eight original arcade puzzles.
- Two challenge types: repair a solution that fails tests, or break a flawed solution with a counterexample.
- Five test categories help players see whether a fix handles basic, minimal, edge, unusual, and performance cases.
- A deterministic daily puzzle and progress tracking stored locally in the browser.
- Python execution through Pyodide in a Web Worker, keeping code runs off the UI thread.
- Zod puzzle schemas and a Node + Pyodide validator that checks references and confirms each intended bug is detectable.

The challenge collection includes adaptations of Grind 75 and NeetCode's Blind 75. Puzzle descriptions, buggy code, hints, and explanations are written for this project; titles link to the original problem pages.

## Built with

React, TypeScript, Vite, Tailwind CSS, CodeMirror 6, Pyodide, Web Workers, Zod, and Vitest.

## Architecture

- `src/puzzles/` stores puzzle data and Zod schemas.
- `src/game/` contains judging, daily selection, streaks, scoring, and local persistence.
- `src/components/` contains the interface and CodeMirror editor.
- `src/runner/` defines the `CodeRunner` interface and the browser Pyodide worker.
- `scripts/` validates the puzzle set with Node and Pyodide.

The runner accepts Python source, an entrypoint, argument cases, and a timeout, then returns a result for each case. Pyodide loads once in a worker; a timed-out worker is terminated and recreated. The interface can later be backed by a server-side runner without changing the game’s judging contract.

This is a client-side learning app, not a secure execution sandbox. Puzzle code and tests are shipped to the browser, and progress is stored in `localStorage` for the current browser and origin.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

The first Python run downloads Pyodide 0.27.7 from jsDelivr, so an internet connection is needed.

## Checks

```sh
npm test                  # Unit tests
npm run validate-puzzles  # Validate references and intended bugs
npm run build             # TypeScript check and production build
```

## Deployment

The app is a static Vite site. `npm run build` writes the deployable site to `dist/`. The production app is hosted on AWS Amplify at the live link above. `amplify.yml` defines the install command, build command, and output directory. The current Amplify deployment was uploaded manually; it is not connected to automatic GitHub deployments.

## Add a puzzle

Add a unique entry to `src/puzzles/puzzles.json` that matches `src/puzzles/schema.ts`. Include a reference solution, a buggy solution with a small intentional mistake, tests for all five categories, an example, three hint levels, and a post-solve explanation. Run the checks above before committing. Puzzle order affects the deterministic daily rotation.
