import styles from './screens.module.css'

type Props = {
  genres: string[]
  selected: string[]
  streak: number
  wrongCount: number
  onToggle: (genre: string) => void
  onStart: () => void
  onManage?: () => void
}

export default function Home({ genres, selected, streak, wrongCount, onToggle, onStart, onManage }: Props) {
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Quiz</h1>
      <p className={styles.muted}>Swap the scroll for one more question.</p>
      <section className={styles.card}>
        <h2 className={styles.heading}>🔥 {streak} day streak</h2>
        <p className={styles.small}>
          {wrongCount} {wrongCount === 1 ? 'question' : 'questions'} in your wrong pile
        </p>
      </section>
      <h2 className={styles.heading}>Genres</h2>
      <div className={styles.chips}>
        {genres.map((genre) => (
          <button
            key={genre}
            className={styles.chip}
            aria-pressed={selected.includes(genre)}
            onClick={() => onToggle(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
      <button className={styles.primary} disabled={selected.length === 0} onClick={onStart}>
        Start
      </button>
      {onManage && (
        <button className={styles.secondary} onClick={onManage}>
          Add or manage questions
        </button>
      )}
    </main>
  )
}
