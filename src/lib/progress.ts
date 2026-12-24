// What the app remembers about your answers. Pure functions, so they are easy to test.

export type Progress = { id: string; wrong: boolean; rightRun: number; lastSeen: number }
export type Streak = { last: string; count: number }

/** How many right answers in a row take a question out of the wrong pile. */
const RIGHT_TO_CLEAR = 2

export function record(before: Progress | undefined, id: string, correct: boolean, now: number): Progress {
  const rightRun = correct ? (before?.rightRun ?? 0) + 1 : 0
  const wrong = !correct || (!!before?.wrong && rightRun < RIGHT_TO_CLEAR)
  return { id, wrong, rightRun, lastSeen: now }
}

// The date on your phone's clock, not UTC.
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const yesterday = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)

export function currentStreak(streak: Streak | undefined, today = new Date()): number {
  const alive = streak && (streak.last === dayKey(today) || streak.last === dayKey(yesterday(today)))
  return alive ? streak.count : 0
}

export function nextStreak(streak: Streak | undefined, today = new Date()): Streak {
  if (streak?.last === dayKey(today)) return streak
  return { last: dayKey(today), count: currentStreak(streak, today) + 1 }
}
