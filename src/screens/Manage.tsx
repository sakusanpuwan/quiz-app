import { useState } from 'react'
import type { QuestionFile } from '../lib/schema'
import QuestionForm, { type Library } from './QuestionForm'
import type { GetImage } from './QuestionImage'
import styles from './screens.module.css'

type Props = { genres: QuestionFile[]; library: Library; getImage: GetImage; onClose: () => void }
type Editing = Parameters<typeof QuestionForm>[0]['editing'] | 'new'

const LIMIT = 50 // drawing hundreds of rows at once makes a phone sluggish

export default function Manage({ genres, library, getImage, onClose }: Props) {
  const [editing, setEditing] = useState<Editing>()
  const [search, setSearch] = useState('')
  const [only, setOnly] = useState('')

  if (editing) {
    return (
      <QuestionForm
        genres={genres.map((g) => g.genre)}
        editing={editing === 'new' ? undefined : editing}
        library={library}
        getImage={getImage}
        onDone={() => setEditing(undefined)}
      />
    )
  }

  const matches = genres
    .filter((g) => !only || g.genre === only)
    .flatMap((g) => g.questions.map((question) => ({ genre: g.genre, question })))
    .filter(({ question }) => `${question.prompt} ${question.options.join(' ')}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <main className={styles.screen}>
      <button className={styles.back} onClick={onClose}>
        ← Back
      </button>
      <h1 className={styles.title}>Manage</h1>
      <button className={styles.chosen} onClick={() => setEditing('new')}>
        Add question
      </button>
      <input
        className={styles.field}
        type="search"
        aria-label="Search questions"
        placeholder="Search questions"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select className={styles.field} aria-label="Show" value={only} onChange={(e) => setOnly(e.target.value)}>
        <option value="">All genres</option>
        {genres.map((g) => (
          <option key={g.genre} value={g.genre}>
            {g.genre} ({g.questions.length})
          </option>
        ))}
      </select>
      <p className={styles.small}>
        Showing {Math.min(LIMIT, matches.length)} of {matches.length}
      </p>
      {matches.slice(0, LIMIT).map(({ genre, question }) => (
        <button key={question.id} className={styles.answer} onClick={() => setEditing({ genre, question })}>
          {question.prompt}
        </button>
      ))}
    </main>
  )
}
