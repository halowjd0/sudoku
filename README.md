# Sudoku

A small, modern Sudoku game built with **Vite + React + TypeScript**.

- Generates puzzles with a **unique solution** (easy / medium / hard)
- Highlights rule conflicts as you play
- Detects when the board is solved
- Fully keyboard-accessible number entry

## Getting started

Requirements: Node.js 20+ (developed on Node 22).

```bash
npm install       # install dependencies
npm run dev       # start the dev server (http://localhost:5173)
```

## Scripts

| Command          | Description                                  |
| ---------------- | -------------------------------------------- |
| `npm run dev`    | Start the Vite dev server (hot reload)       |
| `npm run build`  | Type-check (`tsc -b`) and build for prod     |
| `npm run preview`| Preview the production build locally         |
| `npm run lint`   | Run ESLint over the project                  |
| `npm test`       | Run the unit tests once (Vitest)             |
| `npm run test:watch` | Run tests in watch mode                  |

## Project structure

```
src/
  sudoku.ts        # pure game logic (generation, solving, validation)
  sudoku.test.ts   # unit tests for the game logic
  App.tsx          # game UI (board, numpad, controls)
  App.test.tsx     # component tests
  main.tsx         # React entry point
```

## How to play

Select a cell, then click a number on the numpad or press keys **1–9**. Press
**Backspace** / **Delete** to clear a cell. Given clues are fixed and cannot be
changed. Conflicting cells are highlighted in red.
