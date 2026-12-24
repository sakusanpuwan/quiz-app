import { useState } from 'react'
import { bank } from './lib/bank'
import type { QuestionFile } from './lib/schema'
import Home from './screens/Home'
import Quiz from './screens/Quiz'

export default function App({ genres = bank }: { genres?: QuestionFile[] }) {
  const [selected, setSelected] = useState(() => genres.map((g) => g.genre))
  const [playing, setPlaying] = useState(false)

  if (playing) {
    const pool = genres.filter((g) => selected.includes(g.genre))
    return <Quiz genres={pool} onClose={() => setPlaying(false)} />
  }

  const toggle = (genre: string) =>
    setSelected((now) => (now.includes(genre) ? now.filter((g) => g !== genre) : [...now, genre]))

  return (
    <Home
      genres={genres.map((g) => g.genre)}
      selected={selected}
      onToggle={toggle}
      onStart={() => setPlaying(true)}
    />
  )
}
