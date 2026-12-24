import { useState } from 'react'
import { currentStreak, nextStreak, record, type Progress, type Streak } from './lib/progress'
import type { QuestionFile } from './lib/schema'
import Home from './screens/Home'
import type { GetImage } from './screens/QuestionImage'
import Quiz from './screens/Quiz'

const noImages: GetImage = async () => undefined

type Props = {
  genres: QuestionFile[]
  getImage?: GetImage
  savedProgress?: Progress[]
  savedStreak?: Streak
  onAnswer?: (row: Progress, streak: Streak) => void
}

export default function App({ genres, getImage = noImages, savedProgress = [], savedStreak, onAnswer }: Props) {
  // Remember what is switched off, so a newly downloaded genre starts switched on.
  const [off, setOff] = useState<string[]>([])
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(() => new Map(savedProgress.map((p) => [p.id, p])))
  const [streak, setStreak] = useState(savedStreak)
  const selected = genres.map((g) => g.genre).filter((g) => !off.includes(g))

  function answer(id: string, correct: boolean) {
    const row = record(progress.get(id), id, correct, Date.now())
    const days = nextStreak(streak)
    setProgress(new Map(progress).set(id, row))
    setStreak(days)
    onAnswer?.(row, days)
  }

  if (playing) {
    const pool = genres.filter((g) => selected.includes(g.genre))
    return (
      <Quiz genres={pool} progress={progress} getImage={getImage} onAnswer={answer} onClose={() => setPlaying(false)} />
    )
  }

  const toggle = (genre: string) =>
    setOff((now) => (now.includes(genre) ? now.filter((g) => g !== genre) : [...now, genre]))

  return (
    <Home
      genres={genres.map((g) => g.genre)}
      selected={selected}
      streak={currentStreak(streak)}
      wrongCount={genres.flatMap((g) => g.questions).filter((q) => progress.get(q.id)?.wrong).length}
      onToggle={toggle}
      onStart={() => setPlaying(true)}
    />
  )
}
