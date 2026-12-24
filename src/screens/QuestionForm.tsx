import { useState, type FormEvent } from 'react'
import { shrinkPhoto } from '../lib/photo'
import type { Question } from '../lib/schema'
import QuestionImage, { type GetImage } from './QuestionImage'
import styles from './screens.module.css'

export type Library = {
  save: (genre: string, question: Question, photo?: ArrayBuffer) => Promise<unknown>
  remove: (id: string) => Promise<unknown>
}

type Props = {
  genres: string[]
  editing?: { genre: string; question: Question }
  library: Library
  getImage: GetImage
  onDone: () => void
}

const NEW = 'New genre…'

export default function QuestionForm({ genres, editing, library, getImage, onDone }: Props) {
  const old = editing?.question
  const [genre, setGenre] = useState(editing?.genre ?? genres[0] ?? NEW)
  const [newGenre, setNewGenre] = useState('')
  const [trueFalse, setTrueFalse] = useState(old?.options[0] === 'True')
  const [truth, setTruth] = useState(old?.answer ?? 0)
  const [prompt, setPrompt] = useState(old?.prompt ?? '')
  const [correct, setCorrect] = useState(old && old.options[0] !== 'True' ? old.options[old.answer] : '')
  const [wrong, setWrong] = useState(() => {
    const others = old && old.options[0] !== 'True' ? old.options.filter((_, i) => i !== old.answer) : []
    return [0, 1, 2].map((i) => others[i] ?? '')
  })
  const [explanation, setExplanation] = useState(old?.explanation ?? '')
  const [photo, setPhoto] = useState<File>()
  const [keepImage, setKeepImage] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault() // stop the browser reloading the page
    setBusy(true)
    setError('')
    try {
      const question: Question = {
        id: old?.id ?? `my-${crypto.randomUUID()}`,
        prompt: prompt.trim(),
        options: trueFalse ? ['True', 'False'] : [correct, ...wrong].map((o) => o.trim()).filter(Boolean),
        answer: trueFalse ? truth : 0,
        ...(explanation.trim() && { explanation: explanation.trim() }),
        ...(keepImage && old?.image && { image: old.image }),
      }
      const chosen = genre === NEW ? newGenre.trim() : genre
      if (!chosen || !question.prompt || (!trueFalse && !correct.trim())) {
        throw new Error('Fill in the genre, the question and the correct answer.')
      }
      await library.save(chosen, question, photo && (await shrinkPhoto(photo)))
      onDone()
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not save.')
      setBusy(false)
    }
  }

  async function remove() {
    if (!old || !window.confirm('Delete this question? This cannot be undone.')) return
    try {
      await library.remove(old.id)
      onDone()
    } catch {
      setError('Could not delete.')
    }
  }

  return (
    <form className={styles.screen} onSubmit={submit}>
      <button type="button" className={styles.back} onClick={onDone}>
        ← Back
      </button>
      <h1 className={styles.title}>{old ? 'Edit question' : 'Add question'}</h1>

      <label htmlFor="genre">Genre</label>
      <select id="genre" className={styles.field} value={genre} onChange={(e) => setGenre(e.target.value)}>
        {[...genres, NEW].map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
      {genre === NEW && (
        <>
          <label htmlFor="new-genre">New genre name</label>
          <input id="new-genre" className={styles.field} value={newGenre} onChange={(e) => setNewGenre(e.target.value)} />
        </>
      )}

      <label className={styles.row}>
        <input type="checkbox" checked={trueFalse} onChange={(e) => setTrueFalse(e.target.checked)} />
        True or false
      </label>

      <label htmlFor="prompt">Question</label>
      <textarea id="prompt" className={styles.field} rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />

      {trueFalse ? (
        <div className={styles.row}>
          {['True', 'False'].map((word, i) => (
            <label key={word} className={styles.row}>
              <input type="radio" name="truth" checked={truth === i} onChange={() => setTruth(i)} />
              {word}
            </label>
          ))}
        </div>
      ) : (
        <>
          <label htmlFor="correct">Correct answer</label>
          <input id="correct" className={styles.field} value={correct} onChange={(e) => setCorrect(e.target.value)} />
          {wrong.map((value, i) => (
            <input
              key={i}
              className={styles.field}
              aria-label={`Wrong answer ${i + 1}`}
              placeholder={`Wrong answer ${i + 1}${i > 0 ? ' (optional)' : ''}`}
              value={value}
              onChange={(e) => setWrong(wrong.map((w, j) => (j === i ? e.target.value : w)))}
            />
          ))}
        </>
      )}

      <label htmlFor="explanation">Explanation (optional)</label>
      <textarea
        id="explanation"
        className={styles.field}
        rows={2}
        value={explanation}
        onChange={(e) => setExplanation(e.target.value)}
      />

      {keepImage && old?.image && !photo && (
        <>
          <QuestionImage name={old.image} getImage={getImage} />
          <button type="button" className={styles.secondary} onClick={() => setKeepImage(false)}>
            Remove photo
          </button>
        </>
      )}
      <label htmlFor="photo">Photo (optional)</label>
      <input id="photo" type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0])} />

      {error && (
        <p role="alert" className={styles.bad}>
          {error}
        </p>
      )}
      <button className={styles.primary} disabled={busy}>
        {busy ? 'Saving…' : 'Save question'}
      </button>
      {old && (
        <button type="button" className={`${styles.secondary} ${styles.bad}`} onClick={remove}>
          Delete question
        </button>
      )}
    </form>
  )
}
