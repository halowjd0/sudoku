import { describe, it, expect } from 'vitest'
import {
  cloneGrid,
  emptyGrid,
  findConflicts,
  generatePuzzle,
  generateSolved,
  isSolved,
  isValidPlacement,
  solve,
  SIZE,
  type Grid,
} from './sudoku'

function isValidFullGrid(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c]
      if (v < 1 || v > 9) return false
      if (!isValidPlacement(grid, r, c, v)) return false
    }
  }
  return true
}

describe('emptyGrid', () => {
  it('creates a 9x9 grid filled with zeros', () => {
    const grid = emptyGrid()
    expect(grid).toHaveLength(9)
    expect(grid.every((row) => row.length === 9)).toBe(true)
    expect(grid.flat().every((v) => v === 0)).toBe(true)
  })
})

describe('isValidPlacement', () => {
  it('detects row conflicts', () => {
    const grid = emptyGrid()
    grid[0][0] = 5
    expect(isValidPlacement(grid, 0, 5, 5)).toBe(false)
  })

  it('detects column conflicts', () => {
    const grid = emptyGrid()
    grid[0][0] = 7
    expect(isValidPlacement(grid, 4, 0, 7)).toBe(false)
  })

  it('detects box conflicts', () => {
    const grid = emptyGrid()
    grid[0][0] = 3
    expect(isValidPlacement(grid, 1, 1, 3)).toBe(false)
  })

  it('allows a valid placement', () => {
    const grid = emptyGrid()
    grid[0][0] = 3
    expect(isValidPlacement(grid, 0, 4, 5)).toBe(true)
  })

  it('treats 0 (empty) as always valid', () => {
    const grid = emptyGrid()
    grid[0][0] = 3
    expect(isValidPlacement(grid, 0, 1, 0)).toBe(true)
  })
})

describe('solve', () => {
  it('produces a complete, valid solution', () => {
    const grid = emptyGrid()
    expect(solve(grid, true)).toBe(true)
    expect(isValidFullGrid(grid)).toBe(true)
  })

  it('reports failure for an unsolvable grid', () => {
    const grid = emptyGrid()
    // Two 5s in the same row make the puzzle unsolvable as-is.
    grid[0][0] = 5
    grid[0][1] = 5
    expect(solve(cloneGrid(grid))).toBe(false)
  })
})

describe('generateSolved', () => {
  it('generates a valid, complete grid', () => {
    const grid = generateSolved()
    expect(isValidFullGrid(grid)).toBe(true)
    expect(isSolved(grid)).toBe(true)
  })
})

describe('generatePuzzle', () => {
  it('generates a puzzle with a matching solution', () => {
    const { puzzle, solution, given } = generatePuzzle('easy')
    expect(isSolved(solution)).toBe(true)

    // Every given cell must match the solution.
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (given[r][c]) {
          expect(puzzle[r][c]).toBe(solution[r][c])
        } else {
          expect(puzzle[r][c]).toBe(0)
        }
      }
    }
  })

  it('leaves at least one empty cell to solve', () => {
    const { puzzle } = generatePuzzle('medium')
    const empties = puzzle.flat().filter((v) => v === 0).length
    expect(empties).toBeGreaterThan(0)
  })
})

describe('isSolved', () => {
  it('returns false for an incomplete grid', () => {
    const grid = generateSolved()
    grid[0][0] = 0
    expect(isSolved(grid)).toBe(false)
  })
})

describe('findConflicts', () => {
  it('flags conflicting cells', () => {
    const grid = emptyGrid()
    grid[0][0] = 4
    grid[0][8] = 4
    const conflicts = findConflicts(grid)
    expect(conflicts[0][0]).toBe(true)
    expect(conflicts[0][8]).toBe(true)
    expect(conflicts[1][1]).toBe(false)
  })
})
