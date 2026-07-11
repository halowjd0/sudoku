# AGENTS.md

## Cursor Cloud specific instructions

This is a single-package **Vite + React + TypeScript** app (a Sudoku game). There is one product/service: the web frontend. Dependencies are installed with `npm install` (a `package-lock.json` is committed).

Standard commands are documented in `README.md` (`npm run dev`, `npm run build`, `npm run lint`, `npm test`). Non-obvious notes for future agents:

- **Dev server**: `npm run dev` serves on `http://localhost:5173`. `vite.config.ts` sets `server.host: true`, so it also binds on the VM's network interface.
- **Tests**: `npm test` runs Vitest once (`vitest run`); use `npm run test:watch` for watch mode. Test env is `jsdom` (configured in `vite.config.ts`), with `src/test/setup.ts` loading `@testing-library/jest-dom` matchers.
- **Solver performance gotcha**: `solve()` in `src/sudoku.ts` is a backtracking solver. It rejects grids that already contain a rule violation up front (`hasInitialConflict`). Do **not** remove that guard — without it, `solve()` on an invalid/unsatisfiable grid backtracks almost indefinitely (tens of seconds+), which manifests as a *hung Vitest run* with no timeout firing (the loop is synchronous, so `testTimeout` cannot interrupt it). If a test appears to hang, suspect a synchronous CPU-bound loop in the game logic rather than a Vitest/environment issue.
- Puzzle generation is randomized; `generatePuzzle('hard')` is the slowest path (~100ms) because it verifies solution uniqueness by counting solutions.
