import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App', () => {
  it('renders the board with 81 cells', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /sudoku/i })).toBeInTheDocument()
    expect(screen.getAllByRole('gridcell')).toHaveLength(81)
  })

  it('lets the user fill an empty cell via the numpad', async () => {
    const user = userEvent.setup()
    render(<App />)

    const emptyCell = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-label')?.includes('empty'))
    expect(emptyCell).toBeDefined()

    await user.click(emptyCell!)
    await user.click(screen.getByRole('button', { name: '7' }))

    expect(emptyCell).toHaveTextContent('7')
  })
})
