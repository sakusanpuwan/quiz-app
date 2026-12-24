// Fills the database, then shows the app.
import { useCallback, useEffect, useState } from 'react'
import App from './App'
import type { QuizDb } from './lib/db'
import type { QuestionFile } from './lib/schema'
import { loadGenres, loadImage, syncBank, type Get } from './lib/sync'
import styles from './screens/screens.module.css'

export default function Root({ db, get }: { db: QuizDb; get?: Get }) {
  const [genres, setGenres] = useState<QuestionFile[]>()
  const [problem, setProblem] = useState('')
  const getImage = useCallback((name: string) => loadImage(db, name), [db])

  useEffect(() => {
    async function load() {
      // Show what is already saved straight away, then look for a newer bank.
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

  if (genres) return <App genres={genres} getImage={getImage} />
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Quiz</h1>
      <p className={styles.muted}>{problem || 'Loading questions…'}</p>
    </main>
  )
}
