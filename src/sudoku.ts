export type Cell = number // 0 represents an empty cell
export type Grid = Cell[][]

export const SIZE = 9
export const BOX = 3

/** Create an empty 9x9 grid. */
export function emptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(0))
}

/** Deep clone a grid. */
export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row])
}

/**
 * Check whether placing `value` at (row, col) is valid given the current grid.
 * The cell at (row, col) is ignored during the check so it works for the
 * currently-occupied cell as well.
 */
export function isValidPlacement(
  grid: Grid,
  row: number,
  col: number,
  value: Cell,
): boolean {
  if (value === 0) return true

  for (let i = 0; i < SIZE; i++) {
    if (i !== col && grid[row][i] === value) return false
    if (i !== row && grid[i][col] === value) return false
  }

  const boxRow = Math.floor(row / BOX) * BOX
  const boxCol = Math.floor(col / BOX) * BOX
  for (let r = boxRow; r < boxRow + BOX; r++) {
    for (let c = boxCol; c < boxCol + BOX; c++) {
      if ((r !== row || c !== col) && grid[r][c] === value) return false
    }
  }

  return true
}

/** Find the first empty cell (row, col), or null if the grid is full. */
function findEmpty(grid: Grid): [number, number] | null {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return [r, c]
    }
  }
  return null
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** True if any already-filled cell violates Sudoku rules. */
function hasInitialConflict(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c]
      if (v !== 0 && !isValidPlacement(grid, r, c, v)) return true
    }
  }
  return false
}

/**
 * Solve the grid in place using backtracking.
 * When `randomize` is true, candidate order is shuffled (useful for generation).
 * Returns true if a solution was found. Grids that already contain a rule
 * violation are rejected up front so the solver cannot get stuck exploring an
 * unsatisfiable search space.
 */
export function solve(grid: Grid, randomize = false): boolean {
  if (hasInitialConflict(grid)) return false
  return solveRec(grid, randomize)
}

function solveRec(grid: Grid, randomize: boolean): boolean {
  const empty = findEmpty(grid)
  if (!empty) return true
  const [row, col] = empty

  const candidates = randomize
    ? shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
    : [1, 2, 3, 4, 5, 6, 7, 8, 9]

  for (const value of candidates) {
    if (isValidPlacement(grid, row, col, value)) {
      grid[row][col] = value
      if (solveRec(grid, randomize)) return true
      grid[row][col] = 0
    }
  }
  return false
}

/** Count solutions up to `limit` (used to check uniqueness). */
function countSolutions(grid: Grid, limit = 2): number {
  const empty = findEmpty(grid)
  if (!empty) return 1
  const [row, col] = empty

  let count = 0
  for (let value = 1; value <= SIZE; value++) {
    if (isValidPlacement(grid, row, col, value)) {
      grid[row][col] = value
      count += countSolutions(grid, limit)
      grid[row][col] = 0
      if (count >= limit) break
    }
  }
  return count
}

/** Generate a fully solved grid. */
export function generateSolved(): Grid {
  const grid = emptyGrid()
  solve(grid, true)
  return grid
}

export type Difficulty = 'easy' | 'medium' | 'hard'

const CLUES: Record<Difficulty, number> = {
  easy: 40,
  medium: 32,
  hard: 26,
}

export interface Puzzle {
  puzzle: Grid
  solution: Grid
  /** true where the cell is a fixed clue (not editable) */
  given: boolean[][]
}

/**
 * Generate a puzzle with a unique solution by removing cells from a solved
 * grid while preserving uniqueness.
 */
export function generatePuzzle(difficulty: Difficulty = 'easy'): Puzzle {
  const solution = generateSolved()
  const puzzle = cloneGrid(solution)
  const targetClues = CLUES[difficulty]

  const positions = shuffle(
    Array.from({ length: SIZE * SIZE }, (_, i) => i),
  )

  let clues = SIZE * SIZE
  for (const pos of positions) {
    if (clues <= targetClues) break
    const r = Math.floor(pos / SIZE)
    const c = pos % SIZE
    const backup = puzzle[r][c]
    if (backup === 0) continue

    puzzle[r][c] = 0
    const copy = cloneGrid(puzzle)
    if (countSolutions(copy, 2) !== 1) {
      // Removing this cell breaks uniqueness; put it back.
      puzzle[r][c] = backup
    } else {
      clues--
    }
  }

  const given = puzzle.map((row) => row.map((v) => v !== 0))
  return { puzzle, solution, given }
}

/** True when the grid is completely filled with no rule violations. */
export function isSolved(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c]
      if (v === 0) return false
      if (!isValidPlacement(grid, r, c, v)) return false
    }
  }
  return true
}

/** Return the set of cells that currently conflict with another cell. */
export function findConflicts(grid: Grid): boolean[][] {
  const conflicts = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false),
  )
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c]
      if (v !== 0 && !isValidPlacement(grid, r, c, v)) {
        conflicts[r][c] = true
      }
    }
  }
  return conflicts
}
