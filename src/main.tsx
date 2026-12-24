import '@fontsource/space-grotesk/latin-400.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-700.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import { QuizDb } from './lib/db'
import Root from './Root'
import Updater from './Updater'

// Ask the browser not to clear our data when the phone runs low on space.
navigator.storage?.persist?.()

const db = new QuizDb()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Updater />
    <Root db={db} />
  </StrictMode>,
)
