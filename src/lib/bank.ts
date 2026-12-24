// Stage 2: questions and pictures are built into the app. Stage 3 moves them into the phone's database.
import { parseQuestionFile, type QuestionFile } from './schema'

const files = import.meta.glob('../../content/*.json', { eager: true, import: 'default' })
const images = import.meta.glob('../../content/images/*', { eager: true, query: '?url', import: 'default' })

export const bank: QuestionFile[] = Object.values(files).map(parseQuestionFile)

export const imageUrl = (name: string) => images[`../../content/images/${name}`] as string | undefined
