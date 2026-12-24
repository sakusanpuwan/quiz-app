import 'fake-indexeddb/auto'
import { Dexie } from 'dexie'
import { describe, expect, test } from 'vitest'
import { QuizDb } from './db'
import { currentStreak, nextStreak, record } from './progress'

describe('record', () => {
  test('puts a wrong answer in the pile', () => {
    expect(record(undefined, 'a', false, 5)).toEqual({ id: 'a', wrong: true, rightRun: 0, lastSeen: 5 })
  })

  test('needs two right answers in a row to leave the pile', () => {
    const wrong = record(undefined, 'a', false, 1)
    const once = record(wrong, 'a', true, 2)
    expect(once.wrong).toBe(true)
    expect(record(record(once, 'a', false, 3), 'a', true, 4).wrong).toBe(true)
    expect(record(once, 'a', true, 3).wrong).toBe(false)
  })
})

describe('streak', () => {
  const day = (d: number, hour = 12) => new Date(2026, 11, d, hour)

  test('counts days in a row, once per day', () => {
    const first = nextStreak(undefined, day(30))
    expect(nextStreak(first, day(30, 23)).count).toBe(1)
    const second = nextStreak(first, day(31))
    expect(second.count).toBe(2)
    expect(nextStreak(second, new Date(2027, 0, 1)).count).toBe(3)
  })

  test('survives until the end of the next day, then resets', () => {
    const streak = { last: '2026-12-10', count: 4 }
    expect(currentStreak(streak, day(11, 23))).toBe(4)
    expect(currentStreak(streak, day(12))).toBe(0)
    expect(nextStreak(streak, day(12)).count).toBe(1)
  })
})

test('upgrading the database keeps the questions already on the phone', async () => {
  const old = new Dexie('upgrade')
  old.version(1).stores({ packs: 'genre', images: 'name', meta: 'key' })
  await old.table('meta').put({ key: 'bankVersion', value: 'v1' })
  old.close()

  const db = new QuizDb('upgrade')
  expect((await db.meta.get('bankVersion'))?.value).toBe('v1')
  expect(await db.progress.count()).toBe(0)
})
