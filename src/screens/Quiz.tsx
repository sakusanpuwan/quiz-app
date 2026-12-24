import { useState } from 'react'
import { pickNext, shuffleOptions } from '../lib/picker'
import type { Progress } from '../lib/progress'
import type { QuestionFile } from '../lib/schema'
import QuestionImage, { type GetImage } from './QuestionImage'
import styles from './screens.module.css'

type Props = {
  genres: QuestionFile[]
  progress: ReadonlyMap<string, Progress>
  getImage: GetImage
  onAnswer: (id: string, correct: boolean) => void
  onClose: () => void
}

export default function Quiz({ genres, progress, getImage, onAnswer, onClose }: Props) {
  const pool = genres.flatMap((g) => g.questions)
  const next = (recent: string[]) => shuffleOptions(pickNext(pool, progress, recent))

  const [question, setQuestion] = useState(() => next([]))
  const [recent, setRecent] = useState<string[]>([])
  const [chosen, setChosen] = useState<number | null>(null)

  const answered = chosen !== null
  const correct = chosen === question.answer
  const genre = genres.find((g) => g.questions.some((q) => q.id === question.id))?.genre

  return (
    <main className={styles.screen}>
      <header className={styles.quizHeader}>
        <button className={styles.close} aria-label="Close quiz" onClick={onClose}>
          ✕
        </button>
        {genre}
      </header>

      {question.image && <QuestionImage key={question.id} name={question.image} getImage={getImage} />}
      <h2 className={styles.heading}>{question.prompt}</h2>

      {question.options.map((option, i) => {
        const state = !answered ? '' : i === question.answer ? 'correct' : i === chosen ? 'wrong' : ''
        const mark = state === 'correct' ? '✓ ' : state === 'wrong' ? '✕ ' : ''
        return (
          <button
            key={option}
            className={`${styles.answer} ${state ? styles[state] : ''}`}
            disabled={answered}
            onClick={() => {
              setChosen(i)
              onAnswer(question.id, i === question.answer)
            }}
          >
            {mark + option}
          </button>
        )
      })}

      {answered && (
        <>
          <section className={styles.card} aria-live="polite">
            <strong className={correct ? styles.good : styles.bad}>{correct ? 'Correct!' : 'Not quite. This one will come back soon.'}</strong>
            {question.explanation && <p className={styles.muted}>{question.explanation}</p>}
          </section>
          <button
            className={styles.primary}
            onClick={() => {
              const shown = [...recent, question.id].slice(-10)
              setRecent(shown)
              setQuestion(next(shown))
              setChosen(null)
            }}
          >
            Next
          </button>
        </>
      )}
    </main>
  )
}
