import { describe, expect, test } from 'vitest'
import { pickNext, shuffleOptions } from './picker'

const q = (id: string) => ({ id, prompt: id, options: ['a', 'b', 'c', 'd'], answer: 2 })

describe('pickNext', () => {
  test('never repeats the previous question straight away', () => {
    const pool = [q('1'), q('2'), q('3')]
    for (const r of [0, 0.34, 0.5, 0.99]) {
      expect(pickNext(pool, '2', () => r).id).not.toBe('2')
    }
  })

  test('repeats when there is only one question', () => {
    expect(pickNext([q('1')], '1').id).toBe('1')
  })
})

describe('shuffleOptions', () => {
  test('reorders the options and keeps the answer pointing at the right one', () => {
    const before = q('1')
    const after = shuffleOptions(before, () => 0)
    expect(after.options).not.toEqual(before.options)
    expect([...after.options].sort()).toEqual(before.options)
    expect(after.options[after.answer]).toBe('c')
    expect(before.options).toEqual(['a', 'b', 'c', 'd'])
  })
})
