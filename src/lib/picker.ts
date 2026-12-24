import type { Question } from './schema'

/** A random question, never the one just shown (unless it is the only one). */
export function pickNext(pool: Question[], previousId?: string, random = Math.random): Question {
  const others = pool.filter((q) => q.id !== previousId)
  const from = others.length > 0 ? others : pool
  return from[Math.floor(random() * from.length)]
}

/** A copy with the options in random order, so you learn the answer rather than its position. */
export function shuffleOptions(question: Question, random = Math.random): Question {
  const options = [...question.options]
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  return { ...question, options, answer: options.indexOf(question.options[question.answer]) }
}
