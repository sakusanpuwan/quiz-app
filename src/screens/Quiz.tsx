import { useState } from 'react'
import { pickNext, shuffleOptions } from '../lib/picker'
import type { QuestionFile } from '../lib/schema'
import QuestionImage, { type GetImage } from './QuestionImage'
import styles from './screens.module.css'

type Props = { genres: QuestionFile[]; getImage: GetImage; onClose: () => void }

export default function Quiz({ genres, getImage, onClose }: Props) {
  const pool = genres.flatMap((g) => g.questions)
  const next = (previousId?: string) => shuffleOptions(pickNext(pool, previousId))

  const [question, setQuestion] = useState(() => next())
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
            onClick={() => setChosen(i)}
          >
            {mark + option}
          </button>
        )
      })}

      {answered && (
        <>
          <section className={styles.card} aria-live="polite">
            <strong className={correct ? styles.good : styles.bad}>{correct ? 'Correct!' : 'Not quite.'}</strong>
            {question.explanation && <p className={styles.muted}>{question.explanation}</p>}
          </section>
          <button
            className={styles.primary}
            onClick={() => {
              setQuestion(next(question.id))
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
