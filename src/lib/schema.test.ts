import { describe, expect, test } from 'vitest'
import { parseQuestionFile } from './schema'

const question = {
  id: 'hist-001',
  prompt: 'In which year did the Berlin Wall fall?',
  options: ['1987', '1989', '1991', '1993'],
  answer: 1,
}
const file = (...questions: unknown[]) => ({ genre: 'History', questions })

describe('parseQuestionFile', () => {
  test('accepts a valid file, with optional explanation and image', () => {
    const full = { ...question, explanation: 'It opened on 9 November.', image: 'wall.jpg' }
    expect(parseQuestionFile(file(full)).questions[0]).toEqual(full)
  })

  test.each([
    ['an answer that points past the options', { ...question, answer: 4 }, 'answer'],
    ['a single option', { ...question, options: ['1989'], answer: 0 }, 'options'],
    ['repeated options', { ...question, options: ['1989', '1989'] }, 'options'],
    ['an empty prompt', { ...question, prompt: '  ' }, 'prompt'],
    ['a misspelt field', { ...question, explantion: 'typo' }, 'explantion'],
  ])('rejects %s', (_name, bad, mentions) => {
    expect(() => parseQuestionFile(file(bad))).toThrow(mentions)
  })

  test('rejects two questions with the same id', () => {
    expect(() => parseQuestionFile(file(question, question))).toThrow('hist-001')
  })
})
