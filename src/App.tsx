import { useState } from 'react'
import { currentStreak, nextStreak, record, type Progress, type Streak } from './lib/progress'
import type { QuestionFile } from './lib/schema'
import Home from './screens/Home'
import Manage from './screens/Manage'
import type { Library } from './screens/QuestionForm'
import type { GetImage } from './screens/QuestionImage'
import Quiz from './screens/Quiz'

const noImages: GetImage = async () => undefined

type Props = {
  genres: QuestionFile[]
  getImage?: GetImage
  savedProgress?: Progress[]
  savedStreak?: Streak
  onAnswer?: (row: Progress, streak: Streak) => void
  library?: Library
}

export default function App({ genres, getImage = noImages, savedProgress = [], savedStreak, onAnswer, library }: Props) {
  // Remember what is switched off, so a newly downloaded genre starts switched on.
  const [off, setOff] = useState<string[]>([])
  const [screen, setScreen] = useState<'home' | 'quiz' | 'manage'>('home')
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

  if (screen === 'manage' && library) {
    return <Manage genres={genres} library={library} getImage={getImage} onClose={() => setScreen('home')} />
  }

  if (screen === 'quiz') {
    const pool = genres.filter((g) => selected.includes(g.genre))
    return (
      <Quiz genres={pool} progress={progress} getImage={getImage} onAnswer={answer} onClose={() => setScreen('home')} />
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
      onStart={() => setScreen('quiz')}
      onManage={library && (() => setScreen('manage'))}
    />
  )
}
