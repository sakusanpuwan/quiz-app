// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

afterEach(cleanup)

const genres = [
  {
    genre: 'History',
    questions: [
      { id: 'h1', prompt: 'History one?', options: ['right', 'wrong'], answer: 0, explanation: 'Because.' },
      { id: 'h2', prompt: 'History two?', options: ['right', 'wrong'], answer: 0 },
    ],
  },
  { genre: 'Science', questions: [{ id: 's1', prompt: 'Science one?', options: ['right', 'wrong'], answer: 0 }] },
]

async function start() {
  const user = userEvent.setup()
  render(<App genres={genres} />)
  await user.click(screen.getByRole('button', { name: 'Start' }))
  return user
}

describe('quiz app', () => {
  test('asks only questions from the selected genres', async () => {
    const user = userEvent.setup()
    render(<App genres={genres} />)
    await user.click(screen.getByRole('button', { name: 'History' }))
    await user.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByRole('heading').textContent).toBe('Science one?')
  })

  test('cannot start with no genre selected', async () => {
    const user = userEvent.setup()
    render(<App genres={genres} />)
    await user.click(screen.getByRole('button', { name: 'History' }))
    await user.click(screen.getByRole('button', { name: 'Science' }))
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Start' }).disabled).toBe(true)
  })

  test('marks a wrong answer, shows the right one and blocks a second try', async () => {
    const user = await start()
    await user.click(screen.getByRole('button', { name: 'wrong' }))
    expect(screen.getByText(/Not quite/)).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: '✓ right' }).disabled).toBe(true)
    expect(screen.getByRole('button', { name: '✕ wrong' })).toBeTruthy()
  })

  test('keeps giving questions past the size of the bank', async () => {
    const user = await start()
    let previous = ''
    for (let i = 0; i < 7; i++) {
      const prompt = screen.getByRole('heading').textContent!
      expect(prompt).not.toBe(previous)
      previous = prompt
      await user.click(screen.getByRole('button', { name: 'right' }))
      expect(screen.getByText('Correct!')).toBeTruthy()
      await user.click(screen.getByRole('button', { name: 'Next' }))
    }
  })

  test('the close button returns to the genre screen', async () => {
    const user = await start()
    await user.click(screen.getByRole('button', { name: 'Close quiz' }))
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy()
  })
})

describe('stats', () => {
  test('counts a wrong answer in the pile, starts a streak and saves both', async () => {
    const user = userEvent.setup()
    const save = vi.fn()
    render(<App genres={genres} onAnswer={save} />)
    await user.click(screen.getByRole('button', { name: 'Start' }))
    await user.click(screen.getByRole('button', { name: 'wrong' }))
    await user.click(screen.getByRole('button', { name: 'Close quiz' }))
    expect(screen.getByText('1 question in your wrong pile')).toBeTruthy()
    expect(screen.getByText(/1 day streak/)).toBeTruthy()
    expect(save.mock.calls[0][0]).toMatchObject({ wrong: true })
    expect(save.mock.calls[0][1]).toMatchObject({ count: 1 })
  })
})
