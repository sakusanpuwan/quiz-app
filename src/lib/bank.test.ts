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
