// Fills the database, then shows the app.
import { useCallback, useEffect, useState } from 'react'
import App from './App'
import { loadHistory, saveAnswer, type QuizDb } from './lib/db'
import type { Progress, Streak } from './lib/progress'
import type { QuestionFile } from './lib/schema'
import { loadGenres, loadImage, syncBank, type Get } from './lib/sync'
import styles from './screens/screens.module.css'

export default function Root({ db, get }: { db: QuizDb; get?: Get }) {
  const [genres, setGenres] = useState<QuestionFile[]>()
  const [problem, setProblem] = useState('')
  const [history, setHistory] = useState<Awaited<ReturnType<typeof loadHistory>>>()
  const onAnswer = useCallback(
    (row: Progress, streak: Streak) => {
      saveAnswer(db, row, streak).catch((error) => console.error('Could not save your answer', error))
    },
    [db],
  )
  const getImage = useCallback((name: string) => loadImage(db, name), [db])

  useEffect(() => {
    async function load() {
      // Show what is already saved straight away, then look for a newer bank.
      setHistory(await loadHistory(db))
      const saved = await loadGenres(db)
      if (saved.length > 0) setGenres(saved)
      try {
        if (await syncBank(db, get)) setGenres(await loadGenres(db))
      } catch (error) {
        console.warn('Could not check for new questions', error)
        if (saved.length === 0) setProblem('Connect to the internet and reopen the app to download your questions.')
      }
    }
    load().catch(() => setProblem('The question database could not be opened.'))
  }, [db, get])

  if (genres && history) {
    return (
      <App
        genres={genres}
        getImage={getImage}
        savedProgress={history.progress}
        savedStreak={history.streak}
        onAnswer={onAnswer}
      />
    )
  }
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Quiz</h1>
      <p className={styles.muted}>{problem || 'Loading questions…'}</p>
    </main>
  )
}
