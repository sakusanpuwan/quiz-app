import { useState } from 'react'
import type { QuestionFile } from './lib/schema'
import Home from './screens/Home'
import type { GetImage } from './screens/QuestionImage'
import Quiz from './screens/Quiz'

const noImages: GetImage = async () => undefined

export default function App({ genres, getImage = noImages }: { genres: QuestionFile[]; getImage?: GetImage }) {
  // Remember what is switched off, so a newly downloaded genre starts switched on.
  const [off, setOff] = useState<string[]>([])
  const [playing, setPlaying] = useState(false)
  const selected = genres.map((g) => g.genre).filter((g) => !off.includes(g))

  if (playing) {
    const pool = genres.filter((g) => selected.includes(g.genre))
    return <Quiz genres={pool} getImage={getImage} onClose={() => setPlaying(false)} />
  }

  const toggle = (genre: string) =>
    setOff((now) => (now.includes(genre) ? now.filter((g) => g !== genre) : [...now, genre]))

  return (
    <Home
      genres={genres.map((g) => g.genre)}
      selected={selected}
      onToggle={toggle}
      onStart={() => setPlaying(true)}
    />
  )
}
