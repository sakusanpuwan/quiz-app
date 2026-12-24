import { describe, expect, test } from 'vitest'
import { pickNext, shuffleOptions } from './picker'
import type { Progress } from './progress'

const q = (id: string) => ({ id, prompt: id, options: ['a', 'b', 'c', 'd'], answer: 2 })
const pool = Array.from({ length: 20 }, (_, i) => q(String(i)))
const seen = (id: string, lastSeen: number, wrong = false): [string, Progress] => [id, { id, wrong, rightRun: 0, lastSeen }]
const low = () => 0
const high = () => 0.99

describe('pickNext', () => {
  test('takes from the wrong pile about one time in three', () => {
    const progress = new Map([seen('7', 1, true)])
    expect(pickNext(pool, progress, [], () => 0.2).id).toBe('7')
    expect(pickNext(pool, progress, [], () => 0.5).id).not.toBe('7')
  })

  test('holds a wrong question back until 5 others have been shown', () => {
    const progress = new Map([seen('7', 1, true)])
    expect(pickNext(pool, progress, ['7', '1', '2', '3', '4'], low).id).not.toBe('7')
    expect(pickNext(pool, progress, ['7', '1', '2', '3', '4', '5'], low).id).toBe('7')
  })

  test('prefers questions never seen', () => {
    const progress = new Map(pool.slice(0, 19).map((x) => seen(x.id, 1)))
    for (const random of [low, high]) expect(pickNext(pool, progress, [], random).id).toBe('19')
  })

  test('then picks among those seen longest ago', () => {
    const progress = new Map(pool.map((x, i) => seen(x.id, 100 + i)))
    for (const random of [low, high]) expect(Number(pickNext(pool, progress, [], random).id)).toBeLessThan(4)
  })

  test('never repeats the previous question, however small the pool', () => {
    const two = [q('1'), q('2')]
    const progress = new Map([seen('1', 1, true), seen('2', 2, true)])
    for (const random of [low, high]) expect(pickNext(two, progress, ['1'], random).id).toBe('2')
    expect(pickNext([q('1')], new Map(), ['1']).id).toBe('1')
  })
})

describe('shuffleOptions', () => {
  test('reorders the options and keeps the answer pointing at the right one', () => {
    const before = q('1')
    const after = shuffleOptions(before, low)
    expect(after.options).not.toEqual(before.options)
    expect([...after.options].sort()).toEqual(before.options)
    expect(after.options[after.answer]).toBe('c')
    expect(before.options).toEqual(['a', 'b', 'c', 'd'])
  })

  test('leaves True before False', () => {
    const tf = { id: 't', prompt: 'p', options: ['True', 'False'], answer: 1 }
    expect(shuffleOptions(tf, low)).toEqual(tf)
  })
})
