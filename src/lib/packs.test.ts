import { describe, expect, test } from 'vitest'
import { gunzipJson, gzipJson, mergeQuestions } from './packs'

const q = (id: string, prompt = id) => ({ id, prompt, options: ['a', 'b'], answer: 0 })

describe('gzip', () => {
  test('round-trips and makes repetitive data much smaller', async () => {
    const data = Array.from({ length: 200 }, (_, i) => q(`question-${i}`))
    const bytes = await gzipJson(data)
    expect(bytes.byteLength).toBeLessThan(JSON.stringify(data).length / 4)
    expect(await gunzipJson(bytes)).toEqual(data)
  })
})

describe('mergeQuestions', () => {
  test('adds new ids, updates matching ids and keeps the rest', () => {
    const merged = mergeQuestions([q('1'), q('2')], [q('2', 'changed'), q('3')])
    expect(merged).toEqual([q('1'), q('2', 'changed'), q('3')])
  })
})
