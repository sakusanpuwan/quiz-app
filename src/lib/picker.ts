import type { Progress } from './progress'
import type { Question } from './schema'

const GAP = 5 // a question can come back after this many others
const WRONG_SHARE = 1 / 3 // how often to ask from the wrong pile
const OLDEST_SHARE = 0.2 // once all are seen, choose among the longest-ago fifth

const oneOf = <T>(list: T[], random: () => number) => list[Math.floor(random() * list.length)]

/** Chooses the next question. `recent` lists the ids already shown, oldest first. */
export function pickNext(
  pool: Question[],
  progress: ReadonlyMap<string, Progress>,
  recent: string[],
  random = Math.random,
): Question {
  const gap = Math.min(GAP, pool.length - 1)
  const held = new Set(gap > 0 ? recent.slice(-gap) : [])
  const available = pool.filter((q) => !held.has(q.id))

  const wrong = available.filter((q) => progress.get(q.id)?.wrong)
  const rest = available.filter((q) => !progress.get(q.id)?.wrong)
  if (wrong.length > 0 && (rest.length === 0 || random() < WRONG_SHARE)) return oneOf(wrong, random)

  const unseen = rest.filter((q) => !progress.has(q.id))
  if (unseen.length > 0) return oneOf(unseen, random)

  const oldest = [...rest].sort((a, b) => progress.get(a.id)!.lastSeen - progress.get(b.id)!.lastSeen)
  return oneOf(oldest.slice(0, Math.ceil(oldest.length * OLDEST_SHARE)), random)
}

/** A copy with the options in random order, so you learn the answer rather than its position. */
export function shuffleOptions(question: Question, random = Math.random): Question {
  if (question.options[0] === 'True') return question // True and False stay where you expect them
  const options = [...question.options]
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  return { ...question, options, answer: options.indexOf(question.options[question.answer]) }
}
