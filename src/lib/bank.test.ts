import { expect, test } from 'vitest'
import { parseQuestionFile } from './schema'

const files = Object.values(import.meta.glob('../../content/*.json', { eager: true, import: 'default' }))
const images = Object.keys(import.meta.glob('../../content/images/*', { query: '?url' }))

test('every file in content/ is valid and ids are unique across files', () => {
  const ids = files.flatMap((f) => parseQuestionFile(f).questions.map((q) => q.id))
  expect(ids.length).toBeGreaterThanOrEqual(30)
  expect(new Set(ids).size).toBe(ids.length)
})

test('every image a question names exists in content/images', () => {
  const missing = files
    .flatMap((f) => parseQuestionFile(f).questions)
    .filter((q) => q.image && !images.includes(`../../content/images/${q.image}`))
  expect(missing.map((q) => q.id)).toEqual([])
})

test('no question is asked twice', () => {
  const keys = files.flatMap((f) => parseQuestionFile(f).questions).map((q) => `${q.prompt}|${q.image ?? ''}`)
  expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([])
})

test('true or false questions list True first', () => {
  const odd = files
    .flatMap((f) => parseQuestionFile(f).questions)
    .filter((q) => q.options.includes('True') || q.options.includes('False'))
    .filter((q) => q.options.join() !== 'True,False')
  expect(odd).toEqual([])
})
