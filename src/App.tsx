import { useCallback, useMemo, useState } from 'react'
import './App.css'
import {
  cloneGrid,
  findConflicts,
  generatePuzzle,
  isSolved,
  type Difficulty,
  type Grid,
  type Puzzle,
} from './sudoku'

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [puzzle, setPuzzle] = useState<Puzzle>(() => generatePuzzle('easy'))
  const [grid, setGrid] = useState<Grid>(() => cloneGrid(puzzle.puzzle))
  const [selected, setSelected] = useState<[number, number] | null>(null)

  const conflicts = useMemo(() => findConflicts(grid), [grid])
  const solved = useMemo(() => isSolved(grid), [grid])

  const newGame = useCallback((d: Difficulty) => {
    const p = generatePuzzle(d)
    setDifficulty(d)
    setPuzzle(p)
    setGrid(cloneGrid(p.puzzle))
    setSelected(null)
  }, [])

  const setCell = useCallback(
    (value: number) => {
      if (!selected) return
      const [r, c] = selected
      if (puzzle.given[r][c]) return
      setGrid((prev) => {
        const next = cloneGrid(prev)
        next[r][c] = value
        return next
      })
    },
    [selected, puzzle.given],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!selected) return
      if (e.key >= '1' && e.key <= '9') {
        setCell(Number(e.key))
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        setCell(0)
      }
    },
    [selected, setCell],
  )

  return (
    <div className="app">
      <h1>Sudoku</h1>

      <div className="controls">
        {DIFFICULTIES.map((d) => (
          <button
            key={d}
            className={d === difficulty ? 'active' : ''}
            onClick={() => newGame(d)}
          >
            {d}
          </button>
        ))}
      </div>

      {solved && (
        <div className="banner" role="status">
          Solved! Well done.
        </div>
      )}

      <div
        className="board"
        role="grid"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Sudoku board"
      >
        {grid.map((row, r) => (
          <div className="row" role="row" key={r}>
            {row.map((value, c) => {
              const isGiven = puzzle.given[r][c]
              const isSelected =
                selected != null && selected[0] === r && selected[1] === c
              const hasConflict = conflicts[r][c]
              const classes = [
                'cell',
                isGiven ? 'given' : 'editable',
                isSelected ? 'selected' : '',
                hasConflict ? 'conflict' : '',
                c % 3 === 2 ? 'box-right' : '',
                r % 3 === 2 ? 'box-bottom' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <button
                  key={c}
                  className={classes}
                  role="gridcell"
                  aria-label={`row ${r + 1} column ${c + 1}${
                    value ? ` value ${value}` : ' empty'
                  }`}
                  onClick={() => setSelected([r, c])}
                >
                  {value !== 0 ? value : ''}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <div className="numpad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} onClick={() => setCell(n)} disabled={!selected}>
            {n}
          </button>
        ))}
        <button
          className="erase"
          onClick={() => setCell(0)}
          disabled={!selected}
        >
          Erase
        </button>
      </div>

      <p className="hint">
        Select a cell, then click a number or press keys 1–9. Use Backspace to
        clear.
      </p>
    </div>
  )
}

export default App
