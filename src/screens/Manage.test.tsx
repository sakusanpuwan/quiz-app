// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import Manage from './Manage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const genres = [
  {
    genre: 'History',
    questions: [{ id: 'h1', prompt: 'When?', options: ['1066', '1215'], answer: 1, explanation: 'Because.' }],
  },
]

function setup() {
  const library = { save: vi.fn(async () => {}), remove: vi.fn(async () => {}) }
  render(<Manage genres={genres} library={library} getImage={async () => undefined} onClose={() => {}} />)
  return { library, user: userEvent.setup() }
}
const type = (user: ReturnType<typeof userEvent.setup>, label: string, text: string) =>
  user.type(screen.getByLabelText(label), text)

describe('Manage', () => {
  test('adds a multiple choice question', async () => {
    const { library, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Add question' }))
    await type(user, 'Question', '2 + 2?')
    await type(user, 'Correct answer', '4')
    await type(user, 'Wrong answer 1', '5')
    await user.click(screen.getByRole('button', { name: 'Save question' }))
    expect(library.save).toHaveBeenCalledWith(
      'History',
      { id: expect.stringMatching(/^my-/), prompt: '2 + 2?', options: ['4', '5'], answer: 0 },
      undefined,
    )
  })

  test('adds a true or false question to a new genre', async () => {
    const { library, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Add question' }))
    await user.selectOptions(screen.getByLabelText('Genre'), 'New genre…')
    await type(user, 'New genre name', 'Exams')
    await user.click(screen.getByRole('checkbox', { name: 'True or false' }))
    await type(user, 'Question', 'Water is wet.')
    await user.click(screen.getByRole('radio', { name: 'False' }))
    await user.click(screen.getByRole('button', { name: 'Save question' }))
    expect(library.save).toHaveBeenCalledWith(
      'Exams',
      expect.objectContaining({ options: ['True', 'False'], answer: 1 }),
      undefined,
    )
  })

  test('edits an existing question, keeping its id', async () => {
    const { library, user } = setup()
    await user.click(screen.getByRole('button', { name: 'When?' }))
    expect(screen.getByLabelText<HTMLInputElement>('Correct answer').value).toBe('1215')
    await type(user, 'Question', ' Really?')
    await user.click(screen.getByRole('button', { name: 'Save question' }))
    expect(library.save).toHaveBeenCalledWith(
      'History',
      { id: 'h1', prompt: 'When? Really?', options: ['1215', '1066'], answer: 0, explanation: 'Because.' },
      undefined,
    )
  })

  test('deletes only after you confirm', async () => {
    const { library, user } = setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    await user.click(screen.getByRole('button', { name: 'When?' }))
    await user.click(screen.getByRole('button', { name: 'Delete question' }))
    expect(library.remove).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Delete question' }))
    expect(library.remove).toHaveBeenCalledWith('h1')
    expect(confirm).toHaveBeenCalledTimes(2)
  })

  test('shows why a question could not be saved', async () => {
    const { library, user } = setup()
    library.save.mockRejectedValueOnce(new Error('options must all be different'))
    await user.click(screen.getByRole('button', { name: 'When?' }))
    await user.click(screen.getByRole('button', { name: 'Save question' }))
    expect(screen.getByRole('alert').textContent).toContain('options must all be different')
  })

  test('search narrows the list', async () => {
    const { user } = setup()
    await type(user, 'Search questions', 'zzz')
    expect(screen.queryByRole('button', { name: 'When?' })).toBeNull()
  })
})
