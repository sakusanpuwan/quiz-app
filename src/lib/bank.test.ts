import { expect, test } from 'vitest'
import { parseQuestionFile } from './schema'

const files = Object.values(import.meta.glob('../../content/*.json', { eager: true, import: 'default' }))

test('every file in content/ is valid and ids are unique across files', () => {
  const ids = files.flatMap((f) => parseQuestionFile(f).questions.map((q) => q.id))
  expect(ids.length).toBeGreaterThanOrEqual(30)
  expect(new Set(ids).size).toBe(ids.length)
})
