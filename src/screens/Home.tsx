import styles from './screens.module.css'

type Props = {
  genres: string[]
  selected: string[]
  onToggle: (genre: string) => void
  onStart: () => void
}

export default function Home({ genres, selected, onToggle, onStart }: Props) {
  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Quiz</h1>
      <p className={styles.muted}>Swap the scroll for one more question.</p>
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
    </main>
  )
}
